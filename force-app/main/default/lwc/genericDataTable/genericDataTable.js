import { LightningElement, api, wire } from 'lwc';

import getRecords from '@salesforce/apex/GenericDataTableController.getRecords';
import getRecordCount from '@salesforce/apex/GenericDataTableController.getRecordCount';
import updateRecords from '@salesforce/apex/GenericDataTableController.updateRecords';
import generateCSV from '@salesforce/apex/GenericDataTableController.generateCSV';

import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { getObjectInfo } from 'lightning/uiObjectInfoApi';

export default class GenericDataTable extends LightningElement {

    // ==========================================
    // PUBLIC PROPERTIES
    // ==========================================

@api objectApiName;
@api fields;
@api pageSize = 10;

    @api enableServerPagination;
    @api enableInlineEdit;
    @api enableCsvExport;
    @api enableSearch;

    // ==========================================
    // DATA
    // ==========================================

    columns = [];
    records = [];
    paginatedData = [];
    draftValues = [];

    sortedBy;
    uiSortedBy;
    sortedDirection = 'asc';

    pageNumber = 1;
    totalRecords = 0;

    searchKey = '';

    isLoading = false;
    error;
    errorMessage;

    // ==========================================
    // LDS
    // ==========================================

    @wire(getObjectInfo, {
        objectApiName: '$objectApiName'
    })
    objectInfo;

    // ==========================================
    // LIFECYCLE
    // ==========================================

    connectedCallback() {

        this.enableServerPagination =
            this.enableServerPagination !== undefined
                ? this.enableServerPagination
                : true;

        this.enableInlineEdit =
            this.enableInlineEdit !== undefined
                ? this.enableInlineEdit
                : true;

        this.enableCsvExport =
            this.enableCsvExport !== undefined
                ? this.enableCsvExport
                : true;

        this.enableSearch =
            this.enableSearch !== undefined
                ? this.enableSearch
                : true;

        this.initializeColumns();
        this.loadData();
    }

    // ==========================================
    // COLUMN GENERATION
    // ==========================================

initializeColumns() {

    if (!this.fields) {
        return;
    }

    this.columns = [];

    const fieldList = this.fields.split(',');

    fieldList.forEach(field => {

        const fieldName = field.trim();

        if (fieldName === 'Name') {

            this.columns.push({
                label: 'Name',
                fieldName: 'recordUrl',
                type: 'url',
                sortable: true,
                typeAttributes: {
                    label: {
                        fieldName: 'Name'
                    },
                    target: '_self'
                }
            });

        } else {

            this.columns.push({
                label: fieldName,
                fieldName: fieldName,
                sortable: true,
                editable: this.enableInlineEdit
            });
        }
    });

    this.columns.push({
        type: 'action',
        typeAttributes: {
            rowActions: [
                {
                    label: 'Edit',
                    name: 'edit'
                }
            ]
        }
    });
}

    // ==========================================
    // LOAD DATA
    // ==========================================

    loadData() {

        this.isLoading = true;
        this.error = null;

        Promise.all([
            this.loadRecords(),
            this.loadRecordCount()
        ])
            .finally(() => {
                this.isLoading = false;
            });
    }

async loadRecords() {

    try {

        const result = await getRecords({
            objectApiName: this.objectApiName,
            fields: this.fields,
            pageSize: this.pageSize,
            pageNumber: this.pageNumber,
            searchKey: this.searchKey,
            sortBy: this.sortedBy,
            sortDirection: this.sortedDirection
        });

        this.records = result.map(record => {

            return {
                ...record,
                recordUrl:
                    '/lightning/r/' +
                    this.objectApiName +
                    '/' +
                    record.Id +
                    '/view'
            };
        });

        this.paginatedData = [...this.records];

    } catch (error) {

        this.handleError(error);
    }
}

    async loadRecordCount() {

        try {

            this.totalRecords =
                await getRecordCount({
                    objectApiName: this.objectApiName,
                    searchKey: this.searchKey
                });

        } catch (error) {

            this.handleError(error);
        }
    }

    // ==========================================
    // SEARCH
    // ==========================================

    handleSearch(event) {

        this.searchKey = event.target.value;

        this.pageNumber = 1;

        this.loadData();
    }

    // ==========================================
    // SORT
    // ==========================================
handleSort(event) {

    this.uiSortedBy =
        event.detail.fieldName;

    this.sortedBy =
        event.detail.fieldName === 'recordUrl'
            ? 'Name'
            : event.detail.fieldName;

    this.sortedDirection =
        event.detail.sortDirection;

    this.loadData();
}
    // ==========================================
    // PAGINATION
    // ==========================================

    handleNext() {

        if (this.pageNumber < this.totalPages) {

            this.pageNumber++;

            this.loadData();
        }
    }

    handlePrev() {

        if (this.pageNumber > 1) {

            this.pageNumber--;

            this.loadData();
        }
    }

    get totalPages() {

        return (
            Math.ceil(
                this.totalRecords /
                this.pageSize
            ) || 1
        );
    }

    get disablePrevious() {
        return this.pageNumber <= 1;
    }

    get disableNext() {
        return this.pageNumber >= this.totalPages;
    }

get objectLabel() {

    return this.objectInfo?.data?.label ||
           'Generic Data Table';
}

    // ==========================================
    // INLINE EDIT
    // ==========================================

    async handleSave(event) {

        try {

            this.isLoading = true;

            await updateRecords({
                records: event.detail.draftValues
            });

            this.draftValues = [];

            this.showToast(
                'Success',
                'Records updated successfully',
                'success'
            );

            this.loadData();

        } catch (error) {

            this.handleError(error);

        } finally {

            this.isLoading = false;
        }
    }

    // ==========================================
    // CSV EXPORT
    // ==========================================

async handleExport() {

    try {

        const csvContent =
            await generateCSV({
                objectApiName: this.objectApiName,
                fields: this.fields
            });

        const csvFile =
            'data:text/csv;charset=utf-8,' +
            encodeURIComponent(csvContent);

        const downloadElement =
            document.createElement('a');

        downloadElement.setAttribute(
            'href',
            csvFile
        );

        downloadElement.setAttribute(
            'download',
            this.objectApiName + '.csv'
        );

        document.body.appendChild(
            downloadElement
        );

        downloadElement.click();

        document.body.removeChild(
            downloadElement
        );

        this.showToast(
            'Success',
            'CSV downloaded successfully',
            'success'
        );

    } catch (error) {

        this.handleError(error);
    }
}

    // ==========================================
    // ROW ACTIONS
    // ==========================================

handleRowAction(event) {

    const actionName =
        event.detail.action.name;

    const row =
        event.detail.row;

    switch (actionName) {

        case 'edit':
            window.open(
                '/lightning/r/' +
                this.objectApiName +
                '/' +
                row.Id +
                '/edit',
                '_blank'
            );
            break;

        default:
            break;
    }
}

    // ==========================================
    // HELPERS
    // ==========================================

    get hasData() {

        return this.paginatedData &&
               this.paginatedData.length > 0;
    }

    handleError(error) {

        this.error = error;

        this.errorMessage =
            error?.body?.message ||
            error?.message ||
            'Unexpected Error';

        this.showToast(
            'Error',
            this.errorMessage,
            'error'
        );
    }

    showToast(title, message, variant) {

        this.dispatchEvent(
            new ShowToastEvent({
                title,
                message,
                variant
            })
        );
    }
}