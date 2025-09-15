"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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

export default function BuyersPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [filters, setFilters] = useState({
    city: searchParams.get("city") || "",
    propertyType: searchParams.get("propertyType") || "",
    status: searchParams.get("status") || "",
    timeline: searchParams.get("timeline") || "",
  });

  const pageSize = 10;

  useEffect(() => {
    fetchBuyers();
  }, [currentPage, search, filters]);

  useEffect(() => {
    // Update URL when filters change
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (filters.city) params.set("city", filters.city);
    if (filters.propertyType) params.set("propertyType", filters.propertyType);
    if (filters.status) params.set("status", filters.status);
    if (filters.timeline) params.set("timeline", filters.timeline);
    if (currentPage > 1) params.set("page", currentPage.toString());

    const newUrl = params.toString() ? `/buyers?${params.toString()}` : "/buyers";
    router.replace(newUrl, { scroll: false });
  }, [search, filters, currentPage, router]);

  const fetchBuyers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", currentPage.toString());
      params.set("pageSize", pageSize.toString());
      
      if (search) params.set("search", search);
      if (filters.city) params.set("city", filters.city);
      if (filters.propertyType) params.set("propertyType", filters.propertyType);
      if (filters.status) params.set("status", filters.status);
      if (filters.timeline) params.set("timeline", filters.timeline);

      const response = await fetch(`/api/buyers?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Failed to fetch buyers");
      }
      
      const data = await response.json();
      setBuyers(data.items);
      setTotal(data.total);
    } catch (error) {
      console.error("Error fetching buyers:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearch("");
    setFilters({
      city: "",
      propertyType: "",
      status: "",
      timeline: "",
    });
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="container">
      <div className="page-header">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="page-title">Buyer Leads</h1>
            <p className="page-subtitle">Manage and track your buyer leads</p>
          </div>
          <div className="flex gap-2">
            <Link href="/buyers/import" className="btn btn-secondary">
              Import CSV
            </Link>
            <Link href="/buyers/export" className="btn btn-secondary">
              Export CSV
            </Link>
            <Link href="/buyers/new" className="btn btn-primary">
              Add New Buyer
            </Link>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="card mb-6">
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label" htmlFor="search">Search</label>
            <input
              id="search"
              type="text"
              className="form-input"
              placeholder="Search by name, phone, or email..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="city">City</label>
            <select
              id="city"
              className="form-select"
              value={filters.city}
              onChange={(e) => handleFilterChange("city", e.target.value)}
            >
              <option value="">All Cities</option>
              <option value="Chandigarh">Chandigarh</option>
              <option value="Mohali">Mohali</option>
              <option value="Zirakpur">Zirakpur</option>
              <option value="Panchkula">Panchkula</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="propertyType">Property Type</label>
            <select
              id="propertyType"
              className="form-select"
              value={filters.propertyType}
              onChange={(e) => handleFilterChange("propertyType", e.target.value)}
            >
              <option value="">All Types</option>
              <option value="Apartment">Apartment</option>
              <option value="Villa">Villa</option>
              <option value="Plot">Plot</option>
              <option value="Office">Office</option>
              <option value="Retail">Retail</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="status">Status</label>
            <select
              id="status"
              className="form-select"
              value={filters.status}
              onChange={(e) => handleFilterChange("status", e.target.value)}
            >
              <option value="">All Statuses</option>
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
            <label className="form-label" htmlFor="timeline">Timeline</label>
            <select
              id="timeline"
              className="form-select"
              value={filters.timeline}
              onChange={(e) => handleFilterChange("timeline", e.target.value)}
            >
              <option value="">All Timelines</option>
              <option value="0-3m">0-3 months</option>
              <option value="3-6m">3-6 months</option>
              <option value=">6m">More than 6 months</option>
              <option value="Exploring">Just exploring</option>
            </select>
          </div>

          <div className="form-group flex items-end">
            <button
              onClick={clearFilters}
              className="btn btn-outline"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Results Summary */}
      <div className="mb-4">
        <p className="text-sm text-gray-600">
          Showing {buyers.length} of {total} buyers
        </p>
      </div>

      {/* Table */}
      <div className="table-container">
        {loading ? (
          <div className="text-center p-8">
            <div className="spinner"></div>
            <p>Loading buyers...</p>
          </div>
        ) : buyers.length === 0 ? (
          <div className="text-center p-8">
            <h3 className="card-title">No buyers found</h3>
            <p className="card-description">
              {search || Object.values(filters).some(f => f) 
                ? "Try adjusting your search or filters." 
                : "Get started by adding your first buyer lead."}
            </p>
            {!search && !Object.values(filters).some(f => f) && (
              <Link href="/buyers/new" className="btn btn-primary mt-4">
                Add New Buyer
              </Link>
            )}
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>City</th>
                <th>Property Type</th>
                <th>Budget</th>
                <th>Timeline</th>
                <th>Status</th>
                <th>Updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {buyers.map((buyer) => (
                <tr key={buyer.id}>
                  <td>
                    <Link href={`/buyers/${buyer.id}`} className="table-link">
                      {buyer.fullName}
                    </Link>
                  </td>
                  <td>{buyer.phone}</td>
                  <td>{buyer.email || "-"}</td>
                  <td>{buyer.city}</td>
                  <td>{buyer.propertyType}</td>
                  <td>
                    {buyer.budgetMin && buyer.budgetMax
                      ? `₹${buyer.budgetMin.toLocaleString()}-${buyer.budgetMax.toLocaleString()}`
                      : buyer.budgetMin
                      ? `₹${buyer.budgetMin.toLocaleString()}+`
                      : buyer.budgetMax
                      ? `Up to ₹${buyer.budgetMax.toLocaleString()}`
                      : "-"}
                  </td>
                  <td>{buyer.timeline}</td>
                  <td>
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      buyer.status === "New" ? "bg-blue-100 text-blue-800" :
                      buyer.status === "Qualified" ? "bg-green-100 text-green-800" :
                      buyer.status === "Contacted" ? "bg-yellow-100 text-yellow-800" :
                      buyer.status === "Visited" ? "bg-purple-100 text-purple-800" :
                      buyer.status === "Negotiation" ? "bg-orange-100 text-orange-800" :
                      buyer.status === "Converted" ? "bg-green-100 text-green-800" :
                      buyer.status === "Dropped" ? "bg-red-100 text-red-800" :
                      "bg-gray-100 text-gray-800"
                    }`}>
                      {buyer.status}
                    </span>
                  </td>
                  <td>{new Date(buyer.updatedAt).toLocaleDateString()}</td>
                  <td>
                    <Link href={`/buyers/${buyer.id}`} className="btn btn-outline btn-sm">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-6">
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="btn btn-outline"
            >
              Previous
            </button>
            
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const page = i + 1;
              return (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`btn ${currentPage === page ? "btn-primary" : "btn-outline"}`}
                >
                  {page}
                </button>
              );
            })}
            
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="btn btn-outline"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
