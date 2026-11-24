"use client";

import { type FormEvent, useState } from "react";
import { playTactileSound } from "./tactileAudio";

export function useSubscribe() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const submitForm = async (event: FormEvent) => {
    event.preventDefault();
    setError(false);
    setServerError(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(true);
      return;
    }

    if (submitting) return;
    playTactileSound("switch");
    setSubmitting(true);

    try {
      const response = await fetch("https://subscribers-email-to-notion.jingmiaofenxiang.com", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, website: "zuozizhen.com" }),
      });

      if (response.ok) {
        playTactileSound("feed");
        setSubscribed(true);
        setEmail("");
      } else {
        setServerError(`订阅暂未成功（状态码 ${response.status}），请稍后再试`);
      }
    } catch {
      setServerError("网络连接异常，请稍后再试");
    } finally {
      setSubmitting(false);
    }
  };

  return {
    email,
    setEmail: (val: string) => {
      setEmail(val);
      if (error) setError(false);
      if (serverError) setServerError(null);
    },
    error,
    serverError,
    submitting,
    subscribed,
    submitForm,
  };
}
