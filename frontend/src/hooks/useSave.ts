import { useState } from "react";
import { errorMessage } from "../handlers/postApi";
import { PictureError } from "../handlers/pictures";

// Runs one change at a time, and keeps the reason when it fails
const useSave = () => {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async (action: () => Promise<unknown>) => {
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      await action();
    } catch (error) {
      setError(error instanceof PictureError ? error.message : errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return { saving, error, save };
};

export default useSave;
