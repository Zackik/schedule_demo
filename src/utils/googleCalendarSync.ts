import { ScheduleEvent } from "../types";

const CLIENT_ID = (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID || "763187195994-272clq16dkemeness8f1u915d8sa6ef1.apps.googleusercontent.com";
const SCOPES = "https://www.googleapis.com/auth/calendar.events";

let tokenClient: any = null;
let accessToken: string | null = null;

declare global {
  interface Window {
    google: any;
  }
}

// Load the Google Identity Services script
export function initGoogleAuth(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) {
      setupTokenClient();
      resolve();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => {
      setupTokenClient();
      resolve();
    };
    script.onerror = () => reject(new Error("Failed to load Google Identity Services script."));
    document.body.appendChild(script);
  });
}

function setupTokenClient() {
  tokenClient = window.google.accounts.oauth2.initTokenClient({
    client_id: CLIENT_ID,
    scope: SCOPES,
    callback: (tokenResponse: any) => {
      if (tokenResponse && tokenResponse.access_token) {
        accessToken = tokenResponse.access_token;
      }
    },
  });
}

export function getAccessToken(): Promise<string> {
  return new Promise((resolve, reject) => {
    if (accessToken) {
      resolve(accessToken);
      return;
    }
    if (!tokenClient) {
      reject(new Error("Vui lòng đợi Google Identity Services đang tải..."));
      return;
    }
    
    // Override callback to resolve the promise
    tokenClient.callback = (tokenResponse: any) => {
      if (tokenResponse.error !== undefined) {
        reject(tokenResponse);
      }
      accessToken = tokenResponse.access_token;
      resolve(accessToken!);
    };
    
    tokenClient.requestAccessToken({ prompt: "" }); // show consent window
  });
}

// Helper to format ISO strings missing seconds/timezones for Google Calendar
function formatDateTime(isoString: string) {
  // If it's already a full ISO string with timezone (Z or offset), leave it
  if (isoString.includes("Z") || isoString.match(/[+-]\d\d:\d\d$/)) {
    return isoString;
  }
  // If it's missing seconds (YYYY-MM-DDTHH:mm), add them
  if (isoString.length === 16) {
    return isoString + ":00";
  }
  return isoString;
}

export async function syncEventToGoogle(event: ScheduleEvent): Promise<ScheduleEvent> {
  const token = await getAccessToken();
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  
  const payload = {
    summary: event.title,
    description: event.description || "",
    location: event.location || "",
    start: {
      dateTime: formatDateTime(event.startTime),
      timeZone: timeZone,
    },
    end: {
      dateTime: formatDateTime(event.endTime),
      timeZone: timeZone,
    }
  };

  // Only use PUT if we have a real googleEventId (not a local mock ID)
  const isUpdate = event.googleEventId && !event.googleEventId.startsWith('g-ev-') && event.googleEventId.length > 10;
  
  const url = isUpdate 
    ? `https://www.googleapis.com/calendar/v3/calendars/primary/events/${event.googleEventId}`
    : `https://www.googleapis.com/calendar/v3/calendars/primary/events`;
    
  const method = isUpdate ? "PUT" : "POST";

  const response = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error?.message || "Failed to sync event");
  }

  const data = await response.json();
  
  return {
    ...event,
    isSyncedGoogle: true,
    syncStatus: "synced",
    googleEventId: data.id,
    lastSyncTime: new Date().toISOString(),
    syncError: undefined
  };
}
