# Introduction 
A simple little API demonstration. This will create a NodeJS web page with a counter displaying how many cups of tea drank per day.  

# Dependencies
NodeJS - latest should be fine, no version contraints  
Azure Storage Account Table - Configure the table name, account, and access key in .env

# Environment
Declare variables in .env  

 - account = "storage account name";
 - accountKey = "storage account key";
 - tableName = "storage account table name"

# Usage
Use the API method /api/increment to add a cuppa to today's count, e.g.  

Powershell ```invoke-restMethod -Method POST -Uri "https://<yourURL>/api/increment"```  

Curl ```curl -M POST -Uri "https://<yourURL>/api/increment"```