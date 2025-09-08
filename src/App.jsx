import React, { useState } from "react";
import "./index.css";

function App() {
  const [formData, setFormData] = useState({
    longUrl: "",
    customCode: "",
    expiry: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Form Submitted:", formData);
    alert(`URL Shortened! Check console for details.`);
  };

  return (
    <div className="container">
      <h2>Shorten Your URL</h2>
      <form onSubmit={handleSubmit}>
        <label>Long URL *</label>
        <input
          type="url"
          name="longUrl"
          placeholder="https://example.com/very-long-url"
          value={formData.longUrl}
          onChange={handleChange}
          required
        />

        <label>Custom Short Code (optional)</label>
        <input
          type="text"
          name="customCode"
          placeholder="my-custom-code"
          value={formData.customCode}
          onChange={handleChange}
        />

        <label>Expiry Time (minutes)</label>
        <input
          type="number"
          name="expiry"
          placeholder="e.g. 60"
          value={formData.expiry}
          onChange={handleChange}
        />

        <button type="submit">Shorten URL</button>
      </form>
    </div>
  );
}

export default App;
