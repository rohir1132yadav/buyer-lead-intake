// src/app/buyers/new/page.tsx
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewBuyerPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const body = Object.fromEntries(form.entries()) as Record<string, string>;
    // convert budget fields to numbers if present
    if (body.budgetMin) body.budgetMin = Number(body.budgetMin) as any;
    if (body.budgetMax) body.budgetMax = Number(body.budgetMax) as any;
    // tags: comma separated
    if (body.tags && typeof body.tags === "string") body.tags = (body.tags as string).split(",").map(t => t.trim()).filter(Boolean) as any;

    const res = await fetch("/api/buyers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    if (res.ok) {
      router.push("/buyers");
    } else {
      const data = await res.json();
      alert("Error: " + JSON.stringify(data?.error || data));
    }
    setLoading(false);
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Add New Buyer</h1>
        <p className="page-subtitle">Enter the buyer's information to create a new lead</p>
      </div>

      <form onSubmit={onSubmit} className="form-container">
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label required" htmlFor="fullName">Full Name</label>
            <input
              id="fullName"
              name="fullName"
              className="form-input"
              placeholder="Enter full name"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label required" htmlFor="phone">Phone</label>
            <input
              id="phone"
              name="phone"
              className="form-input"
              placeholder="Enter phone number"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              className="form-input"
              placeholder="Enter email address"
            />
          </div>

          <div className="form-group">
            <label className="form-label required" htmlFor="city">City</label>
            <select name="city" className="form-select" defaultValue="Chandigarh">
              <option value="">Select a city</option>
              <option value="Chandigarh">Chandigarh</option>
              <option value="Mohali">Mohali</option>
              <option value="Zirakpur">Zirakpur</option>
              <option value="Panchkula">Panchkula</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label required" htmlFor="propertyType">Property Type</label>
            <select name="propertyType" className="form-select" defaultValue="Apartment">
              <option value="">Select property type</option>
              <option value="Apartment">Apartment</option>
              <option value="Villa">Villa</option>
              <option value="Plot">Plot</option>
              <option value="Office">Office</option>
              <option value="Retail">Retail</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="bhk">BHK (if Apartment/Villa)</label>
            <input
              id="bhk"
              name="bhk"
              className="form-input"
              placeholder="1, 2, 3, 4, Studio"
            />
          </div>

          <div className="form-group">
            <label className="form-label required" htmlFor="purpose">Purpose</label>
            <select name="purpose" className="form-select" defaultValue="Buy">
              <option value="">Select purpose</option>
              <option value="Buy">Buy</option>
              <option value="Rent">Rent</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="budgetMin">Budget Min</label>
            <input
              id="budgetMin"
              name="budgetMin"
              type="number"
              className="form-input"
              placeholder="Minimum budget"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="budgetMax">Budget Max</label>
            <input
              id="budgetMax"
              name="budgetMax"
              type="number"
              className="form-input"
              placeholder="Maximum budget"
            />
          </div>

          <div className="form-group">
            <label className="form-label required" htmlFor="timeline">Timeline</label>
            <select name="timeline" className="form-select" defaultValue="Exploring">
              <option value="">Select timeline</option>
              <option value="0-3m">0-3 months</option>
              <option value="3-6m">3-6 months</option>
              <option value=">6m">More than 6 months</option>
              <option value="Exploring">Just exploring</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label required" htmlFor="source">Source</label>
            <select name="source" className="form-select" defaultValue="Website">
              <option value="">Select source</option>
              <option value="Website">Website</option>
              <option value="Referral">Referral</option>
              <option value="Walk-in">Walk-in</option>
              <option value="Call">Call</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="notes">Notes</label>
            <textarea
              id="notes"
              name="notes"
              className="form-textarea"
              placeholder="Additional notes..."
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="tags">Tags (comma separated)</label>
            <input
              id="tags"
              name="tags"
              className="form-input"
              placeholder="tag1, tag2, tag3"
            />
          </div>
        </div>

        <div className="text-center mt-4">
          <button
            type="submit"
            className="form-button"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Creating...
              </>
            ) : (
              'Create Buyer'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
