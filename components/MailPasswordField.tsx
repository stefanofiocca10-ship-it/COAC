"use client";

import { useState } from "react";

export function MailPasswordField() {
  const [visible, setVisible] = useState(true);
  return (
    <div className="field">
      <label htmlFor="password">Incollate qui la password</label>
      <input
        id="password"
        name="password"
        className="mail-pass"
        type={visible ? "text" : "password"}
        autoComplete="off"
        required
        maxLength={80}
        placeholder="Incollate la password copiata"
      />
      <label className="check">
        <input type="checkbox" checked={visible} onChange={(event) => setVisible(event.target.checked)} />
        Mostra le lettere mentre incollate
      </label>
    </div>
  );
}
