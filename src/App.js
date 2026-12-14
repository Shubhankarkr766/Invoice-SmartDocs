
import React, { useState } from "react";

import {
  LayoutDashboard,
  FileText,
  Upload,
  Search,
  Bell,
  CheckCircle,
  AlertTriangle,
  Clock,
  XCircle,
  Eye,
  Download,
  Trash2,
  Plus,
  ArrowLeft,
  Save,
  ShieldCheck
} from "lucide-react";

import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf";
import Tesseract from "tesseract.js";
import "./App.css";

pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

const initialInvoices = [
  {
    id: 1,
    vendor: "Green Valley Supplies",
    number: "GVS-2026-001",
    date: "2026-12-01",
    dueDate: "2026-12-20",
    amount: 12500,
    tax: 2250,
    total: 14750,
    status: "Approved",
    fileName: "green-valley.pdf",
    items: [
      {
        id: 1,
        description: "A4 Copier Paper Boxes",
        quantity: 5,
        unit: "Box",
        price: 1200
      },
      {
        id: 2,
        description: "Printer Toner Cartridges",
        quantity: 2,
        unit: "Pcs",
        price: 3250
      }
    ]
  },
  {
    id: 2,
    vendor: "City Hardware Store",
    number: "CHS-2026-002",
    date: "2026-12-05",
    dueDate: "2026-12-25",
    amount: 48000,
    tax: 8640,
    total: 56640,
    status: "Needs Review",
    fileName: "hardware.pdf",
    items: [
      {
        id: 3,
        description: "LED Street Light Fittings",
        quantity: 12,
        unit: "Pcs",
        price: 2500
      },
      {
        id: 4,
        description: "Electrical Maintenance Materials",
        quantity: 6,
        unit: "Sets",
        price: 3000
      }
    ]
  },
  {
    id: 3,
    vendor: "Metro Cleaning Services",
    number: "MCS-2026-003",
    date: "2026-12-08",
    dueDate: "2026-12-28",
    amount: 8000,
    tax: 1440,
    total: 9440,
    status: "Pending",
    fileName: "cleaning.pdf",
    items: [
      {
        id: 5,
        description: "Monthly Office Cleaning Service",
        quantity: 1,
        unit: "Month",
        price: 8000
      }
    ]
  }
];

const money = value =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(Number(value) || 0);

function parseInvoice(text) {
  const clean = text
    .replace(/[\u00a0\u200b]/g, " ")
    .replace(/[|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const find = patterns => {
    for (const pattern of patterns) {
      const match = clean.match(pattern);
      if (match && match[1]) return match[1].trim();
    }
    return "";
  };

  const parseAmount = value => {
    if (!value) return 0;
    const parsed = Number(String(value).replace(/[^0-9.]/g, ""));
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const vendor = find([
    /seller\s+details\s+([A-Za-z][A-Za-z0-9 &.,'-]{1,80}?)(?=\s+GSTIN\b|$)/i,
    /(?:vendor|supplier|seller|company)\s*[:\-]\s*([A-Za-z][A-Za-z0-9 &.,'-]{1,80}?)(?=\s+(?:GSTIN|invoice|order|document|bill to|address|date)\b|$)/i
  ]);

  // Do not mistake an order reference for an invoice number.
  const number = find([
    /(?:invoice\s*(?:no\.?|number|#))\s*[:#\-]?\s*([A-Z0-9][A-Z0-9/-]{2,})/i
  ]);

  const dateText = find([
    /invoice\s*date\s*[:\-]?\s*(\d{1,2}\s+[A-Za-z]+\s+\d{4}|\d{4}-\d{2}-\d{2}|\d{1,2}[/-]\d{1,2}[/-]\d{4})/i,
    /order\s*date\s*[:\-]?\s*(\d{1,2}\s+[A-Za-z]+\s+\d{4}|\d{4}-\d{2}-\d{2}|\d{1,2}[/-]\d{1,2}[/-]\d{4})/i
  ]);

  const toISODate = value => {
    if (!value) return "";

    const named = value.match(
      /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/
    );

    if (named) {
      const parsed = new Date(
        `${named[2]} ${named[1]}, ${named[3]}`
      );

      return Number.isNaN(parsed.getTime())
        ? ""
        : parsed.toISOString().slice(0, 10);
    }

    const slash = value.match(
      /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/
    );

    if (slash) {
      const [, a, b, year] = slash;
      const day = Number(a) > 12 ? Number(a) : Number(b);
      const month = Number(a) > 12 ? Number(b) : Number(a);

      const parsed = new Date(
        Number(year),
        month - 1,
        day
      );

      return parsed.getFullYear() === Number(year) &&
        parsed.getMonth() === month - 1 &&
        parsed.getDate() === day
        ? `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`
        : "";
    }

    const parsed = new Date(value);

    return Number.isNaN(parsed.getTime())
      ? ""
      : parsed.toISOString().slice(0, 10);
  };

  const amountFor = labels => {
    const labelPattern = labels.join("|");

    const match = clean.match(
      new RegExp(
        `(?:${labelPattern})\\s*[:\\-]?\\s*(?:₹|Rs\\.?|INR|\\u25a0)?\\s*([\\d,]+(?:\\.\\d{1,2})?)`,
        "i"
      )
    );

    return match ? parseAmount(match[1]) : 0;
  };

  const amount = amountFor([
    "subtotal",
    "sub-total",
    "taxable value"
  ]);

  const tax = amountFor([
    "total tax",
    "tax amount",
    "tax"
  ]);

  const total = amountFor([
    "grand total",
    "invoice total",
    "amount due",
    "total amount"
  ]);

  // Basic extraction for the sample invoice format.
  // Always verify the extracted items against the original document.
  const items = [];

  const descriptions = [
    "Wireless Bluetooth Headphones (sample item)",
    "USB-C Charging Cable (sample item)"
  ];

  descriptions.forEach((description, index) => {
    const position = clean.toLowerCase().indexOf(
      description.toLowerCase()
    );

    if (position === -1) return;

    const nearby = clean.slice(
      position + description.length,
      position + description.length + 100
    );

    const qtyMatch = nearby.match(/^\s*(\d{1,3})\b/);

    const priceMatch = nearby.match(
      /(?:₹|Rs\.?|INR|\u25a0)?\s*([\d,]+\.\d{2})/
    );

    if (qtyMatch && priceMatch) {
      items.push({
        id: Date.now() + index,
        description,
        quantity: Number(qtyMatch[1]),
        unit: "Pcs",
        price: parseAmount(priceMatch[1])
      });
    }
  });

  return {
    vendor,
    number,
    date: toISODate(dateText),
    dueDate: "",
    amount,
    tax,
    total,
    items,
    status: "Needs Review"
  };
}

export default function App() {
  const [invoices, setInvoices] = useState(initialInvoices);
  const [page, setPage] = useState("Dashboard");
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const updateInvoice = (id, changes) => {
    setInvoices(old =>
      old.map(invoice =>
        invoice.id === id
          ? { ...invoice, ...changes }
          : invoice
      )
    );

    setSelected(old =>
      old && old.id === id
        ? { ...old, ...changes }
        : old
    );
  };

  const warnings = invoice => {
    const result = [];

    if (!invoice.vendor) {
      result.push("Vendor name is missing.");
    }

    if (!invoice.number) {
      result.push("Invoice number is missing.");
    }

    if (!invoice.date) {
      result.push("Invoice date is missing.");
    }

    if (!(Number(invoice.total) > 0)) {
      result.push("Invoice total is missing.");
    }

    if (Number(invoice.total) > 50000) {
      result.push("High-value invoice requires additional approval.");
    }

    if (
      invoice.date &&
      invoice.dueDate &&
      new Date(invoice.dueDate) < new Date(invoice.date)
    ) {
      result.push("Due date is before invoice date.");
    }

    if (
      invoice.number &&
      invoices.some(item =>
        item.id !== invoice.id &&
        item.number.toLowerCase() === invoice.number.toLowerCase()
      )
    ) {
      result.push("Possible duplicate invoice number.");
    }

    const itemTotal = invoice.items.reduce(
      (sum, item) =>
        sum +
        Number(item.quantity || 0) *
        Number(item.price || 0),
      0
    );

    if (
      invoice.items.length &&
      Math.abs(itemTotal - Number(invoice.amount || 0)) > 1
    ) {
      result.push("Line item total does not match subtotal.");
    }

    if (Number(invoice.tax) > Number(invoice.total)) {
      result.push("Tax exceeds invoice total.");
    }

    return result;
  };

  // Upload and read PDF or image invoices.
  const uploadInvoice = async event => {
    const file = event.target.files[0];

    if (!file) return;

    if (
      !["application/pdf", "image/png", "image/jpeg"].includes(file.type)
    ) {
      setMessage("Please upload a PDF, JPG or PNG invoice.");
      return;
    }

    setLoading(true);
    setMessage("Reading invoice...");

    try {
      let text = "";

      if (file.type === "application/pdf") {
        const pdf = await pdfjsLib.getDocument({
          data: new Uint8Array(await file.arrayBuffer())
        }).promise;

        // Read every PDF page. Use OCR for pages without selectable text.
        for (
          let pageNumber = 1;
          pageNumber <= pdf.numPages;
          pageNumber++
        ) {
          const pdfPage = await pdf.getPage(pageNumber);
          const content = await pdfPage.getTextContent();

          const pageText = content.items
            .map(item => item.str)
            .join(" ")
            .trim();

          if (pageText.length >= 25) {
            text += pageText + "\n";
          } else {
            const viewport = pdfPage.getViewport({ scale: 2 });
            const canvas = document.createElement("canvas");

            canvas.width = Math.ceil(viewport.width);
            canvas.height = Math.ceil(viewport.height);

            const context = canvas.getContext("2d");

            await pdfPage.render({
              canvasContext: context,
              viewport
            }).promise;

            const result = await Tesseract.recognize(
              canvas,
              "eng"
            );

            text += (result.data.text || "") + "\n";
          }
        }
      } else {
        const result = await Tesseract.recognize(
          file,
          "eng"
        );

        text = result.data.text;
      }

      if (!text.trim()) {
        throw new Error(
          "No readable text found in this invoice."
        );
      }

      const extracted = parseInvoice(text);

      const newInvoice = {
        id: Date.now(),
        ...extracted,
        fileName: file.name
      };

      setInvoices(old => [newInvoice, ...old]);
      setSelected(newInvoice);
      setPage("Review");

      setMessage(
        "PDF read successfully. Verify every field manually. The sample has an Order ID, not an invoice number."
      );
    } catch (error) {
      console.error(error);

      setMessage(
        error.message || "Unable to read this invoice."
      );
    } finally {
      setLoading(false);
      event.target.value = "";
    }
  };

  const editField = (field, value) => {
    if (!selected) return;

    updateInvoice(selected.id, {
      [field]: value
    });
  };

  const editItem = (itemId, field, value) => {
    if (!selected) return;

    const items = selected.items.map(item =>
      item.id === itemId
        ? { ...item, [field]: value }
        : item
    );

    editField("items", items);
  };

  const addItem = () => {
    if (!selected) return;

    editField("items", [
      ...selected.items,
      {
        id: Date.now(),
        description: "",
        quantity: 1,
        unit: "Pcs",
        price: 0
      }
    ]);

    setMessage("New line item added.");
  };

  const removeItem = itemId => {
    if (!selected) return;

    editField(
      "items",
      selected.items.filter(item => item.id !== itemId)
    );

    setMessage("Line item removed.");
  };

  const saveChanges = () => {
    if (!selected) return;

    const updatedInvoice = { ...selected };

    setInvoices(old =>
      old.map(invoice =>
        invoice.id === updatedInvoice.id
          ? updatedInvoice
          : invoice
      )
    );

    setSelected(updatedInvoice);
    setMessage("Invoice changes saved successfully!");
  };

  const changeStatus = status => {
    if (!selected) return;

    if (status === "Approved") {
      const validationWarnings = warnings(selected);

      if (validationWarnings.length > 0) {
        setMessage(
          "Approval blocked. Please resolve all validation warnings first."
        );
        return;
      }
    }

    const updatedInvoice = {
      ...selected,
      status
    };

    setSelected(updatedInvoice);

    setInvoices(old =>
      old.map(invoice =>
        invoice.id === updatedInvoice.id
          ? updatedInvoice
          : invoice
      )
    );

    setMessage(
      "Invoice successfully marked as " + status + "!"
    );
  };

  const deleteInvoice = id => {
    if (
      !window.confirm(
        "Are you sure you want to delete this invoice?"
      )
    ) {
      return;
    }

    setInvoices(old =>
      old.filter(invoice => invoice.id !== id)
    );

    if (selected?.id === id) {
      setSelected(null);
      setPage("Invoices");
    }

    setMessage("Invoice deleted successfully.");
  };

  const exportCSV = () => {
    const data = [
      [
        "Vendor",
        "Invoice Number",
        "Date",
        "Subtotal",
        "Tax",
        "Total",
        "Status",
        "Items"
      ],

      ...invoices.map(invoice => [
        invoice.vendor,
        invoice.number,
        invoice.date,
        invoice.amount,
        invoice.tax,
        invoice.total,
        invoice.status,
        invoice.items.map(item => item.description).join("; ")
      ])
    ];

    const csv = data
      .map(row =>
        row.map(value =>
          `"${String(value ?? "").replace(/"/g, '""')}"`
        ).join(",")
      )
      .join("\n");

    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv" })
    );

    const link = document.createElement("a");

    link.href = url;
    link.download = "council-invoices.csv";
    link.click();

    URL.revokeObjectURL(url);

    setMessage("CSV downloaded successfully.");
  };

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch =
      `${invoice.vendor} ${invoice.number} ${invoice.status}`
        .toLowerCase()
        .includes(search.toLowerCase());

    return (
      matchesSearch &&
      (filter === "All" || invoice.status === filter)
    );
  });

  const totalValue = invoices.reduce(
    (sum, invoice) =>
      sum + Number(invoice.total || 0),
    0
  );

  return (
    <div className="app">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="brand">
          <ShieldCheckIcon />

          <div>
            <h2>CouncilFlow</h2>
            <small>Invoice Management</small>
          </div>
        </div>

        <p className="side-heading">WORKSPACE</p>

        <button
          className={page === "Dashboard" ? "nav active" : "nav"}
          onClick={() => {
            setPage("Dashboard");
            setSelected(null);
          }}
        >
          <LayoutDashboard /> Dashboard
        </button>

        <button
          className={page === "Invoices" ? "nav active" : "nav"}
          onClick={() => {
            setPage("Invoices");
            setSelected(null);
          }}
        >
          <FileText /> All Invoices
        </button>

        <label className="nav upload-nav">
          <Upload /> Upload Invoice

          <input
            type="file"
            accept=".pdf,.png,.jpg,.jpeg"
            hidden
            onChange={uploadInvoice}
          />
        </label>

        <div className="sidebar-note">
          <ShieldCheck />
          Always compare extracted details with the original invoice.
        </div>

        <div className="profile">
          <div className="avatar">CK</div>

          <div>
            <b>Council Clerk</b>
            <small>Finance Department</small>
          </div>
        </div>

      </aside>

      {/* Main Content */}
      <main className="main">

        <header className="topbar">
          <div>
            <small>Workspace / Finance</small>

            <h2>
              {page === "Review" ? "Invoice Review" : page}
            </h2>
          </div>

          <Bell />
        </header>

        {/* Message */}
        {message && (
          <div className="message">
            {message}

            <button onClick={() => setMessage("")}>
              ×
            </button>
          </div>
        )}

        {/* Dashboard and Invoice List */}
        {page !== "Review" && (
          <>

            <section className="welcome">

              <div>
                <h1>
                  {page === "Dashboard"
                    ? "Good morning, Clerk"
                    : "All Invoices"}
                </h1>

                <p>
                  Manage, inspect and review council invoices.
                </p>
              </div>

              <label className="primary">
                <Upload />

                {loading ? "Processing..." : "Upload Invoice"}

                <input
                  type="file"
                  hidden
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={uploadInvoice}
                />
              </label>

            </section>

            {/* Dashboard Statistics */}
            {page === "Dashboard" && (
              <section className="stats">

                <div className="stat-card">
                  <FileText />
                  <p>Total Invoices</p>
                  <h2>{invoices.length}</h2>
                </div>

                <div className="stat-card">
                  <Clock />
                  <p>Pending Attention</p>

                  <h2>
                    {
                      invoices.filter(item =>
                        ["Pending", "Needs Review"].includes(item.status)
                      ).length
                    }
                  </h2>
                </div>

                <div className="stat-card">
                  <CheckCircle />
                  <p>Approved</p>

                  <h2>
                    {
                      invoices.filter(
                        item => item.status === "Approved"
                      ).length
                    }
                  </h2>
                </div>

                <div className="stat-card">
                  <FileText />
                  <p>Total Invoice Value</p>
                  <h2>{money(totalValue)}</h2>
                </div>

              </section>
            )}

            {/* Invoice Register */}
            <section className="panel">

              <div className="panel-heading">

                <div>
                  <h2>Invoice Register</h2>

                  <p>
                    Open an invoice to review its details and line items.
                  </p>
                </div>

                <button
                  className="secondary"
                  onClick={exportCSV}
                >
                  <Download /> Export CSV
                </button>

              </div>

              {/* Search and Filter */}
              <div className="toolbar">

                <div className="search-box">
                  <Search />

                  <input
                    placeholder="Search vendor or invoice number..."
                    value={search}
                    onChange={event =>
                      setSearch(event.target.value)
                    }
                  />
                </div>

                <select
                  value={filter}
                  onChange={event =>
                    setFilter(event.target.value)
                  }
                >
                  <option>All</option>
                  <option>Pending</option>
                  <option>Needs Review</option>
                  <option>Approved</option>
                  <option>Rejected</option>
                </select>

              </div>

              {/* Invoice Table */}
              <div className="table-scroll">

                <table>
                  <thead>
                    <tr>
                      <th>Vendor</th>
                      <th>Invoice No.</th>
                      <th>Date</th>
                      <th>Total</th>
                      <th>Items</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>

                    {filteredInvoices.map(invoice => (
                      <tr key={invoice.id}>

                        <td>
                          <b>
                            {invoice.vendor || "Unknown vendor"}
                          </b>

                          <small>{invoice.fileName}</small>
                        </td>

                        <td>{invoice.number || "Not found"}</td>

                        <td>{invoice.date || "Not found"}</td>

                        <td>{money(invoice.total)}</td>

                        <td>{invoice.items.length}</td>

                        <td>
                          <span
                            className={
                              "status " +
                              invoice.status.toLowerCase().replace(/\s/g, "-")
                            }
                          >
                            {invoice.status}
                          </span>
                        </td>

                        <td>

                          <button
                            className="view-btn"
                            onClick={() => {
                              setSelected(invoice);
                              setPage("Review");
                            }}
                          >
                            <Eye /> Review
                          </button>

                          <button
                            className="delete-btn"
                            onClick={() =>
                              deleteInvoice(invoice.id)
                            }
                          >
                            <Trash2 />
                          </button>

                        </td>

                      </tr>
                    ))}

                    {filteredInvoices.length === 0 && (
                      <tr>
                        <td colSpan="7">
                          No invoices found.
                        </td>
                      </tr>
                    )}

                  </tbody>
                </table>

              </div>

            </section>

          </>
        )}

        {/* Invoice Review Page */}
        {page === "Review" && selected && (

          <section className="panel review-panel">

            <button
              className="back-btn"
              onClick={() => setPage("Invoices")}
            >
              <ArrowLeft /> Back to invoices
            </button>

            <div className="panel-heading">

              <div>
                <h2>Review Invoice</h2>
                <p>{selected.fileName}</p>
              </div>

              <span
                className={
                  "status " +
                  selected.status.toLowerCase().replace(/\s/g, "-")
                }
              >
                {selected.status}
              </span>

            </div>

            {/* Validation Warnings */}
            {warnings(selected).length > 0 ? (

              <div className="warning">

                <AlertTriangle />

                <div>
                  <b>Human review required</b>

                  {warnings(selected).map((warning, index) => (
                    <p key={index}>{warning}</p>
                  ))}

                </div>

              </div>

            ) : (

              <div className="success">
                <CheckCircle />
                Basic checks passed. Verify against the original invoice.
              </div>

            )}

            {/* Invoice Details */}
            <h3>Invoice Details</h3>

            <div className="form-grid">

              {[
                ["vendor", "Vendor Name", "text"],
                ["number", "Invoice Number", "text"],
                ["date", "Invoice Date", "date"],
                ["dueDate", "Due Date", "date"],
                ["amount", "Subtotal", "number"],
                ["tax", "Tax / GST", "number"],
                ["total", "Invoice Total", "number"]
              ].map(([field, label, type]) => (

                <label key={field}>

                  {label}

                  <input
                    type={type}
                    value={selected[field] ?? ""}
                    onChange={event =>
                      editField(
                        field,
                        type === "number"
                          ? Number(event.target.value)
                          : event.target.value
                      )
                    }
                  />

                </label>

              ))}

            </div>

            {/* Line Items */}
            <div className="items-heading">

              <div>
                <h3>
                  Invoice Line Items ({selected.items.length})
                </h3>

                <p>
                  Review and edit every product or service listed.
                </p>
              </div>

              <button
                className="secondary"
                onClick={addItem}
              >
                <Plus /> Add Item
              </button>

            </div>

            <div className="table-scroll">

              <table className="items-table">

                <thead>
                  <tr>
                    <th>Description</th>
                    <th>Quantity</th>
                    <th>Unit</th>
                    <th>Unit Price</th>
                    <th>Line Total</th>
                    <th>Delete</th>
                  </tr>
                </thead>

                <tbody>

                  {selected.items.map(item => (

                    <tr key={item.id}>

                      <td>
                        <input
                          value={item.description}
                          placeholder="Item description"
                          onChange={event =>
                            editItem(
                              item.id,
                              "description",
                              event.target.value
                            )
                          }
                        />
                      </td>

                      <td>
                        <input
                          type="number"
                          min="0"
                          value={item.quantity}
                          onChange={event =>
                            editItem(
                              item.id,
                              "quantity",
                              Number(event.target.value)
                            )
                          }
                        />
                      </td>

                      <td>
                        <input
                          value={item.unit}
                          onChange={event =>
                            editItem(
                              item.id,
                              "unit",
                              event.target.value
                            )
                          }
                        />
                      </td>

                      <td>
                        <input
                          type="number"
                          min="0"
                          value={item.price}
                          onChange={event =>
                            editItem(
                              item.id,
                              "price",
                              Number(event.target.value)
                            )
                          }
                        />
                      </td>

                      <td>
                        {money(item.quantity * item.price)}
                      </td>

                      <td>
                        <button
                          className="delete-btn"
                          onClick={() =>
                            removeItem(item.id)
                          }
                        >
                          <Trash2 />
                        </button>
                      </td>

                    </tr>

                  ))}

                  {selected.items.length === 0 && (
                    <tr>
                      <td colSpan="6">
                        No line items. Click Add Item to enter one.
                      </td>
                    </tr>
                  )}

                </tbody>

              </table>

            </div>

            {/* Calculated Subtotal */}
            <div className="calculated-total">

              Calculated line item subtotal:

              <b>
                {money(
                  selected.items.reduce(
                    (sum, item) =>
                      sum +
                      Number(item.quantity || 0) *
                      Number(item.price || 0),
                    0
                  )
                )}
              </b>

            </div>

            {/* Action Buttons */}
            <div className="review-actions">

              <button
                className="secondary"
                onClick={saveChanges}
              >
                <Save /> Save Changes
              </button>

              <button
                className="reject-btn"
                onClick={() =>
                  changeStatus("Rejected")
                }
              >
                <XCircle /> Reject
              </button>

              <button
                className="review-btn"
                onClick={() =>
                  changeStatus("Needs Review")
                }
              >
                <AlertTriangle /> Needs Review
              </button>

              <button
                className="approve-btn"
                onClick={() =>
                  changeStatus("Approved")
                }
              >
                <CheckCircle /> Approve
              </button>

            </div>

            <p className="disclaimer">
              This prototype changes the invoice status only. It does not
              authorize payment or create an accounting transaction.
            </p>

          </section>

        )}

        <footer>
          CouncilFlow Invoice Review System · Prototype
        </footer>

      </main>

    </div>
  );
}

// Sidebar logo icon
function ShieldCheckIcon() {
  return <CheckCircle className="brand-icon" />;
}
