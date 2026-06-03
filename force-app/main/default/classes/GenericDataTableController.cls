public with sharing class GenericDataTableController {

    @AuraEnabled(cacheable=true)
    public static List<SObject> getRecords(
        String objectApiName,
        String fields,
        Integer pageSize,
        Integer pageNumber,
        String searchKey,
        String sortBy,
        String sortDirection
    ) {

        if(String.isBlank(objectApiName)){
            throw new AuraHandledException('Object API Name is required');
        }

        if(String.isBlank(fields)){
            throw new AuraHandledException('Fields are required');
        }

        Map<String, Schema.SObjectType> globalDescribe =
            Schema.getGlobalDescribe();

        if(!globalDescribe.containsKey(objectApiName)){
            throw new AuraHandledException('Invalid Object Name');
        }

        Integer page = (pageNumber == null || pageNumber < 1)
            ? 1
            : pageNumber;

        Integer size = (pageSize == null || pageSize < 1)
            ? 10
            : pageSize;

        Integer offsetRows = (page - 1) * size;

        String query =
            'SELECT Id,' + fields +
            ' FROM ' + objectApiName;

        // Dynamic Search
        if(String.isNotBlank(searchKey)){

            List<String> searchConditions =
                new List<String>();

            Map<String, Schema.SObjectField> fieldMap =
                globalDescribe
                    .get(objectApiName)
                    .getDescribe()
                    .fields
                    .getMap();

            for(String fieldName : fields.split(',')){

                fieldName = fieldName.trim();

                if(fieldMap.containsKey(fieldName)){

                    Schema.DescribeFieldResult fieldDescribe =
                        fieldMap.get(fieldName).getDescribe();

                    if(fieldDescribe.getType() ==
                        Schema.DisplayType.String){

                        searchConditions.add(
                            fieldName +
                            ' LIKE \'%' +
                            String.escapeSingleQuotes(searchKey) +
                            '%\''
                        );
                    }
                }
            }

            if(!searchConditions.isEmpty()){

                query +=
                    ' WHERE ' +
                    String.join(
                        searchConditions,
                        ' OR '
                    );
            }
        }

        // Sorting
        if(String.isNotBlank(sortBy)){

            query +=
                ' ORDER BY ' +
                sortBy + ' ' +
                (
                    sortDirection == 'desc'
                    ? 'DESC'
                    : 'ASC'
                );
        }

        // Pagination
        query +=
            ' LIMIT ' + size +
            ' OFFSET ' + offsetRows;

        return Database.query(query);
    }

    @AuraEnabled(cacheable=true)
    public static Integer getRecordCount(
        String objectApiName,
        String searchKey
    ) {

        String query =
            'SELECT COUNT() FROM ' +
            objectApiName;

        return Database.countQuery(query);
    }

    @AuraEnabled
    public static void updateRecords(
        List<SObject> records
    ) {

        if(records == null || records.isEmpty()){

            throw new AuraHandledException(
                'No records to update'
            );
        }

        update records;
    }

    @AuraEnabled(cacheable=true)
    public static String generateCSV(
        String objectApiName,
        String fields
    ) {

        String csvContent = '';

        List<String> fieldList =
            fields.split(',');

        csvContent +=
            String.join(fieldList, ',') +
            '\n';

        String query =
            'SELECT ' +
            fields +
            ' FROM ' +
            objectApiName +
            ' LIMIT 5000';

        List<SObject> records =
            Database.query(query);

        for(SObject rec : records){

            List<String> row =
                new List<String>();

            for(String fieldName : fieldList){

                fieldName = fieldName.trim();

                Object value =
                    rec.get(fieldName);

                String fieldValue =
                    value == null
                    ? ''
                    : String.valueOf(value);

                fieldValue =
                    '"' +
                    fieldValue.replace('"','""') +
                    '"';

                row.add(fieldValue);
            }

            csvContent +=
                String.join(row, ',') +
                '\n';
        }

        return csvContent;
    }
}