// export const BACKEND_URL = "http://localhost:8787/api/v1"

const useStub = import.meta.env.VITE_USE_STUB === "true";

export const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

if(!useStub && (!BACKEND_URL || BACKEND_URL === "undefined")) {
  throw new Error("BACKEND_URL is not defined in the environment variables.");
}