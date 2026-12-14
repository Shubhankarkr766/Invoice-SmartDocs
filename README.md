# CouncilFlow – Invoice Review System
### Challenge: Invoice Review System – shubhankar kumar Gupta 

## The problem, in my words

Managing invoices manually can be time-consuming and error-prone. Employees need to check invoice details, verify vendor information, calculate totals, check taxes, and identify duplicate invoices before approving them.

I developed **CouncilFlow – Invoice Review System** to simplify invoice management by allowing users to upload invoices and extract important information automatically.

The system helps users review invoice details, identify missing information, detect possible errors, and perform human verification before approval.

## Questions I asked (and the answers), and questions I'd still ask

### Questions I asked

**1. How can users upload invoices?**

Users can upload PDF, JPG, and PNG invoice files.

**2. How can invoice information be extracted?**

The application uses PDF.js to extract selectable PDF text and Tesseract.js OCR to read scanned PDFs and images.

**3. How can incorrect invoice information be identified?**

The system performs basic validation checks for missing vendor names, invoice numbers, dates, totals, duplicate invoice numbers, and subtotal mismatches.

**4. How can users verify invoice details?**

The Human Review section displays validation warnings and allows users to manually edit invoice information.

**5. Can users approve or reject invoices?**

Yes. Users can save changes, approve, reject, or mark invoices as needing review.

### Questions I'd still ask

- How can the system support more invoice formats and languages?
- How can AI improve invoice data extraction?
- How can we integrate database storage?
- How can multiple users access the application with different roles?
- How can we improve fraud detection and duplicate invoice identification?

## Assumptions I made

- Users have basic knowledge of invoice management.
- Invoice documents are uploaded in PDF, JPG, or PNG format.
- PDF files may contain selectable text or scanned images.
- OCR may not always extract information accurately.
- Extracted invoice information must be verified by a human before approval.
- The current application is a frontend prototype and does not process actual payments.
- Invoice records are maintained in React application state and are not permanently stored in a database.

## What I built and how to run it

### Technologies used

- React.js – Frontend development
- JavaScript – Application functionality
- CSS3 – Styling and responsive design
- PDF.js – PDF text extraction and page rendering
- Tesseract.js – Optical Character Recognition (OCR)
- Lucide React – Icons

### Main features

1. **Dashboard**
   - Total invoices
   - Pending invoices
   - Approved invoices
   - Total invoice value

2. **Invoice Upload**
   - Upload PDF invoices
   - Upload JPG and PNG invoices
   - Read multi-page PDF documents
   - Extract text using OCR when required

3. **Invoice Information Extraction**
   - Vendor name
   - Invoice number
   - Invoice date
   - Subtotal
   - Tax amount
   - Grand total

4. **Human Verification**
   - Identify missing invoice information
   - Display validation warnings
   - Manually edit extracted details
   - Add or remove invoice line items
   - Verify invoice information before approval

5. **Invoice Management**
   - Approve invoices
   - Reject invoices
   - Mark invoices as needing review
   - Search and filter invoices
   - Delete invoice records

6. **Export**
   - Export invoice records to CSV format.

### How to run the project

**Step 1: Clone the repository**

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

**Step 2: Open the project folder**

```bash
cd invoice
```

**Step 3: Install dependencies**

```bash
npm install
```

**Step 4: Install required packages**

```bash
npm install pdfjs-dist tesseract.js lucide-react
```

**Step 5: Start the application**

```bash
npm start
```

If your project uses Vite instead of Create React App, use:

```bash
npm run dev
```

**Step 6: Open in browser**

```text
http://localhost:3000
```

For Vite, use the local URL displayed in your terminal, usually http://localhost:5173.

## How I checked it works

I tested the application using different invoice-related scenarios.

| Test case | Expected result |
|---|---|
| Upload PDF invoice | Extract readable text |
| Upload JPG invoice | Read invoice using OCR |
| Upload PNG invoice | Read invoice using OCR |
| Upload scanned PDF | Use OCR for scanned pages |
| Upload multi-page PDF | Read all pages |
| Missing invoice number | Display a validation warning |
| Missing vendor details | Require human verification |
| Edit invoice details | Allow changes to fields |
| Save changes | Update invoice information |
| Approve invoice | Check validation warnings |
| Reject invoice | Update invoice status |
| Export CSV | Download invoice records |

**Note:** These are the intended test cases based on the implemented functionality. Actual results should be confirmed by running the application with test invoices.

## How I used AI tools

I used ChatGPT as an AI development assistant throughout the project.

AI tools helped me with:

- Understanding React.js concepts.
- Writing and improving JavaScript code.
- Implementing invoice extraction logic.
- Integrating PDF.js and Tesseract.js.
- Identifying and fixing coding errors.
- Improving the user interface using CSS.
- Implementing human verification and validation checks.
- Preparing project documentation and README.md.

I reviewed and tested the generated code while developing the application.

## What I'd do next with more time

If I had more time, I would improve the application with the following features:

1. Integrate AI-powered invoice data extraction to handle different invoice layouts.
2. Support multiple languages and international invoice formats.
3. Add database integration using MySQL or MongoDB.
4. Implement user authentication and role-based access.
5. Improve duplicate invoice and suspicious transaction detection.
6. Add detailed GST validation, including CGST, SGST, and IGST.
7. Generate downloadable invoice verification reports.
8. Deploy the application online for public access.

## Demo: 3–5 minute video

Demo Video: 
https://drive.google.com/file/d/1RqWdvtvQdaoPnTLpDQBT6FxGwUmaRx0Y/view?usp=sharing

The demonstration video will cover:

1. Introduction to CouncilFlow.
2. Dashboard overview.
3. Uploading an invoice.
4. Extracting invoice information.
5. Human verification process.
6. Editing and saving invoice details.
7. Approving and rejecting invoices.
8. Exporting invoice records.

---

### Project Information

**Project Name:** CouncilFlow – Invoice Review System

Developer:shubhankar kumar gupta

**Frontend:** React.js, JavaScript, CSS3

**Libraries:** PDF.js, Tesseract.js, Lucide React

**Project Type:** Invoice Management and Review System

**Status:** Frontend Prototype / Demo Ready
