"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Buyer {
  id: string;
  fullName: string;
  email?: string;
  phone: string;
  city: string;
  propertyType: string;
  bhk?: string;
  purpose: string;
  budgetMin?: number;
  budgetMax?: number;
  timeline: string;
  source: string;
  status: string;
  notes?: string;
  tags?: string[];
  ownerId: string;
  updatedAt: string;
  createdAt: string;
}

interface BuyerHistory {
  id: string;
  changedBy: string;
  changedAt: string;
  diff: any;
}

export default function BuyerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState<string>("");
  const router = useRouter();
  const [buyer, setBuyer] = useState<Buyer | null>(null);
  const [history, setHistory] = useState<BuyerHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    params.then(({ id: resolvedId }) => {
      setId(resolvedId);
    });
  }, [params]);

  useEffect(() => {
    if (id) {
      fetchBuyer();
      fetchHistory();
    }
  }, [id]);

  const fetchBuyer = async () => {
    try {
      const response = await fetch(`/api/buyers/${id}`);
      if (!response.ok) {
        throw new Error("Failed to fetch buyer");
      }
      const data = await response.json();
      setBuyer(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch buyer");
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const response = await fetch(`/api/buyers/${id}/history`);
      if (response.ok) {
        const data = await response.json();
        setHistory(data);
      }
    } catch (err) {
      console.error("Failed to fetch history:", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!buyer) return;

    setSaving(true);
    setError(null);

    const form = new FormData(e.currentTarget);
    const body: any = Object.fromEntries(form.entries());
    
    // Convert budget fields to numbers if present
    if (body.budgetMin) body.budgetMin = Number(body.budgetMin);
    if (body.budgetMax) body.budgetMax = Number(body.budgetMax);
    
    // Convert tags
    if (body.tags && typeof body.tags === "string") {
      body.tags = body.tags.split(",").map((t: string) => t.trim()).filter(Boolean);
    }

    // Include updatedAt for concurrency check
    body.updatedAt = buyer.updatedAt;

    try {
      const response = await fetch(`/api/buyers/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        const updatedBuyer = await response.json();
        setBuyer(updatedBuyer);
        setEditing(false);
        fetchHistory(); // Refresh history
      } else {
        const data = await response.json();
        if (response.status === 409) {
          setError("Record was changed by someone else. Please refresh and try again.");
          fetchBuyer(); // Refresh buyer data
        } else {
          setError(data.error || "Failed to update buyer");
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update buyer");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this buyer? This action cannot be undone.")) {
      return;
    }

    try {
      const response = await fetch(`/api/buyers/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        router.push("/buyers");
      } else {
        const data = await response.json();
        setError(data.error || "Failed to delete buyer");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete buyer");
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="text-center">
          <div className="spinner"></div>
          <p>Loading buyer details...</p>
        </div>
      </div>
    );
  }

  if (error && !buyer) {
    return (
      <div className="container">
        <div className="error">
          <h2>Error</h2>
          <p>{error}</p>
          <Link href="/buyers" className="btn btn-primary">
            Back to Buyers
          </Link>
        </div>
      </div>
    );
  }

  if (!buyer) {
    return (
      <div className="container">
        <div className="text-center">
          <h1>Buyer not found</h1>
          <Link href="/buyers" className="btn btn-primary">
            Back to Buyers
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="page-title">{buyer.fullName}</h1>
            <p className="page-subtitle">Buyer Details</p>
          </div>
          <div className="flex gap-2">
            {!editing && (
              <button
                onClick={() => setEditing(true)}
                className="btn btn-primary"
              >
                Edit
              </button>
            )}
            <button
              onClick={handleDelete}
              className="btn btn-outline"
            >
              Delete
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="error">
          <p>{error}</p>
        </div>
      )}

      <div className="form-container">
        {editing ? (
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label required" htmlFor="fullName">Full Name</label>
                <input
                  id="fullName"
                  name="fullName"
                  className="form-input"
                  defaultValue={buyer.fullName}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label required" htmlFor="phone">Phone</label>
                <input
                  id="phone"
                  name="phone"
                  className="form-input"
                  defaultValue={buyer.phone}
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
                  defaultValue={buyer.email || ""}
                />
              </div>

              <div className="form-group">
                <label className="form-label required" htmlFor="city">City</label>
                <select name="city" className="form-select" defaultValue={buyer.city}>
                  <option value="Chandigarh">Chandigarh</option>
                  <option value="Mohali">Mohali</option>
                  <option value="Zirakpur">Zirakpur</option>
                  <option value="Panchkula">Panchkula</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label required" htmlFor="propertyType">Property Type</label>
                <select name="propertyType" className="form-select" defaultValue={buyer.propertyType}>
                  <option value="Apartment">Apartment</option>
                  <option value="Villa">Villa</option>
                  <option value="Plot">Plot</option>
                  <option value="Office">Office</option>
                  <option value="Retail">Retail</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="bhk">BHK</label>
                <select name="bhk" className="form-select" defaultValue={buyer.bhk || ""}>
                  <option value="">Select BHK</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                  <option value="Studio">Studio</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label required" htmlFor="purpose">Purpose</label>
                <select name="purpose" className="form-select" defaultValue={buyer.purpose}>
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
                  defaultValue={buyer.budgetMin || ""}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="budgetMax">Budget Max</label>
                <input
                  id="budgetMax"
                  name="budgetMax"
                  type="number"
                  className="form-input"
                  defaultValue={buyer.budgetMax || ""}
                />
              </div>

              <div className="form-group">
                <label className="form-label required" htmlFor="timeline">Timeline</label>
                <select name="timeline" className="form-select" defaultValue={buyer.timeline}>
                  <option value="0-3m">0-3 months</option>
                  <option value="3-6m">3-6 months</option>
                  <option value=">6m">More than 6 months</option>
                  <option value="Exploring">Just exploring</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label required" htmlFor="source">Source</label>
                <select name="source" className="form-select" defaultValue={buyer.source}>
                  <option value="Website">Website</option>
                  <option value="Referral">Referral</option>
                  <option value="Walk-in">Walk-in</option>
                  <option value="Call">Call</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="status">Status</label>
                <select name="status" className="form-select" defaultValue={buyer.status}>
                  <option value="New">New</option>
                  <option value="Qualified">Qualified</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Visited">Visited</option>
                  <option value="Negotiation">Negotiation</option>
                  <option value="Converted">Converted</option>
                  <option value="Dropped">Dropped</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="notes">Notes</label>
                <textarea
                  id="notes"
                  name="notes"
                  className="form-textarea"
                  defaultValue={buyer.notes || ""}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="tags">Tags (comma separated)</label>
                <input
                  id="tags"
                  name="tags"
                  className="form-input"
                  defaultValue={buyer.tags?.join(", ") || ""}
                />
              </div>
            </div>

            <div className="text-center mt-4">
              <button
                type="submit"
                className="form-button"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <span className="spinner"></span>
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="btn btn-secondary ml-2"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="card-title mb-4">Basic Information</h3>
              <div className="space-y-3">
                <div>
                  <strong>Name:</strong> {buyer.fullName}
                </div>
                <div>
                  <strong>Phone:</strong> {buyer.phone}
                </div>
                <div>
                  <strong>Email:</strong> {buyer.email || "-"}
                </div>
                <div>
                  <strong>City:</strong> {buyer.city}
                </div>
                <div>
                  <strong>Property Type:</strong> {buyer.propertyType}
                </div>
                {buyer.bhk && (
                  <div>
                    <strong>BHK:</strong> {buyer.bhk}
                  </div>
                )}
                <div>
                  <strong>Purpose:</strong> {buyer.purpose}
                </div>
              </div>
            </div>

            <div>
              <h3 className="card-title mb-4">Requirements</h3>
              <div className="space-y-3">
                <div>
                  <strong>Budget:</strong>{" "}
                  {buyer.budgetMin && buyer.budgetMax
                    ? `₹${buyer.budgetMin.toLocaleString()} - ₹${buyer.budgetMax.toLocaleString()}`
                    : buyer.budgetMin
                    ? `₹${buyer.budgetMin.toLocaleString()}+`
                    : buyer.budgetMax
                    ? `Up to ₹${buyer.budgetMax.toLocaleString()}`
                    : "Not specified"}
                </div>
                <div>
                  <strong>Timeline:</strong> {buyer.timeline}
                </div>
                <div>
                  <strong>Source:</strong> {buyer.source}
                </div>
                <div>
                  <strong>Status:</strong> {buyer.status}
                </div>
                {buyer.tags && buyer.tags.length > 0 && (
                  <div>
                    <strong>Tags:</strong> {buyer.tags.join(", ")}
                  </div>
                )}
              </div>
            </div>

            {buyer.notes && (
              <div className="md:col-span-2">
                <h3 className="card-title mb-4">Notes</h3>
                <p className="text-gray-700">{buyer.notes}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {history.length > 0 && (
        <div className="card mt-6">
          <h3 className="card-title mb-4">Recent Changes</h3>
          <div className="space-y-3">
            {history.slice(0, 5).map((h) => (
              <div key={h.id} className="border-l-4 border-blue-500 pl-4">
                <div className="text-sm text-gray-600">
                  {new Date(h.changedAt).toLocaleString()} by {h.changedBy}
                </div>
                <div className="text-sm">
                  {Object.entries(h.diff.before || {}).map(([key, value]) => {
                    const newValue = h.diff.after?.[key];
                    if (value !== newValue) {
                      return (
                        <div key={key}>
                          <strong>{key}:</strong> {String(value)} → {String(newValue)}
                        </div>
                      );
                    }
                    return null;
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
