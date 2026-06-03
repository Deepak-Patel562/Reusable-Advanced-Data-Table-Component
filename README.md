# Reusable Data Table Component

## Deployment Steps

### 1. Clone Repository

```bash
git clone <your-github-repo-url>
```

### 2. Open Project in VS Code

Open the Salesforce project folder in VS Code.

### 3. Authorize Salesforce Org

```bash
sf org login web
```

### 4. Deploy Source to Org

```bash
sf project deploy start
```

OR

```bash
sfdx force:source:deploy -p force-app
```

### 5. Open Salesforce Org

```bash
sf org open
```

---

# Test Data Creation

Create sample records for testing.

## Sample Account Records

Create Accounts with the following fields:

* Name
* Industry
* Phone

| Name     | Industry   | Phone      |
| -------- | ---------- | ---------- |
| ABC Corp | Banking    | 9876543210 |
| XYZ Ltd  | Healthcare | 9123456780 |

---

## Sample Contact Records

Create Contacts with the following fields:

* First Name
* Last Name
* Email
* Phone

| First Name | Last Name | Email                                   |
| ---------- | --------- | --------------------------------------- |
| John       | Doe       | [john@test.com](mailto:john@test.com)   |
| David      | Smith     | [david@test.com](mailto:david@test.com) |

---

## Sample Opportunity Records

Create Opportunities with the following fields:

* Name
* Stage Name
* Amount
* Close Date

| Name   | Stage Name    | Amount |
| ------ | ------------- | ------ |
| Deal 1 | Prospecting   | 5000   |
| Deal 2 | Qualification | 10000  |

---

# How to Run the Application

## 1. Open Lightning App Builder

Navigate to:

**Setup → Lightning App Builder**

## 2. Create a Lightning Page

Create either:

* App Page
* Home Page

## 3. Add Reusable Data Table Component

Drag and drop the **Reusable Data Table** component onto the page.

## 4. Configure Component Properties

### Account Configuration

| Property      | Value                  |
| ------------- | ---------------------- |
| objectApiName | Account                |
| fields        | Name,Industry,Phone |
| pageSize      | 5                      |

### Contact Configuration

| Property      | Value                             |
| ------------- | --------------------------------- |
| objectApiName | Contact                           |
| fields        | FirstName,LastName,Email,Phone |
| pageSize      | 5                                 |

### Opportunity Configuration

| Property      | Value                              |
| ------------- | ---------------------------------- |
| objectApiName | Opportunity                        |
| fields        | Name,StageName,Amount,CloseDate |
| pageSize      | 5                                  |

## 5. Enable Features

Enable the following component features from App Builder:

* Search
* Export CSV
* Pagination
* Inline Edit

## 6. Save and Activate

1. Click **Save**
2. Click **Activate**
3. Refresh the page

---

# Features to Test

## Search

Search records dynamically across the configured fields.

## Sorting

Click column headers to sort records in ascending or descending order.

## Pagination

Navigate records using:

* Previous
* Next

buttons.

## Inline Editing

Edit field values directly within the datatable and save changes.

## CSV Export

Click **Export CSV** to download displayed records.

## Row Actions

Use the row action menu to open record details.

## Error Handling

Verify the following scenarios:

* Loading Spinner
* Error Messages
* No Records Found Message
* Success Toast Notifications

---

# Expected Result

The same reusable component should dynamically work for:

* Account
* Contact
* Opportunity
* Custom Objects

without requiring any code changes.
