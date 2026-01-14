import { useState, useCallback } from "react";
import { 
  normalizePhoneNumber, 
  formatPhoneNumber, 
  detectNetwork, 
  isValidPhoneNumber,
  getNetworkName,
  type NetworkType 
} from "@/lib/phoneUtils";

export function usePhoneNumber(initialValue = "") {
  const [rawPhone, setRawPhone] = useState(initialValue);
  const [touched, setTouched] = useState(false);

  const normalized = normalizePhoneNumber(rawPhone);
  const formatted = formatPhoneNumber(rawPhone);
  const network = detectNetwork(rawPhone);
  const isValid = isValidPhoneNumber(rawPhone);
  const networkName = getNetworkName(network);

  const handleChange = useCallback((value: string) => {
    setRawPhone(value);
  }, []);

  const handleBlur = useCallback(() => {
    setTouched(true);
  }, []);

  const reset = useCallback(() => {
    setRawPhone("");
    setTouched(false);
  }, []);

  return {
    rawPhone,
    normalized,
    formatted,
    network,
    networkName,
    isValid,
    touched,
    error: touched && rawPhone && !isValid ? "Invalid phone number" : null,
    handleChange,
    handleBlur,
    reset,
    setRawPhone,
  };
}
