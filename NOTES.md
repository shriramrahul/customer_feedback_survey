NOTES

STEP 1: Take INPUT a Mobile number : length 10
GET https://ssvfurcity-api.sbmurban.org/ss/api/cf/phoneNumberExists/{phoneNumber}

Response is this when the customer has not yet given the survey
{
    "status": 1,
    "data": "KY2UZ5V2SnAaw6j9aQMu15c++rkUIPEA8xd1ZJ/JWe+quOZQA4qA9N11QcmQX1mA1usxfAkoUPgY0MiLeHV3uIa583NHWJAbJN++AzFhcCIyH3MoD30oKfCNOuy+wSa2ojx9bEIgE683AKDmwqE7DgBeupRO/BAygiyRj6zsNehZ7hbyzSZXtZEazJjt5iNTZF322tqNQxVbQIp8jLCe+LnmGgTU1WDhOL01z59nn8dz5DS9+wyP+dDLziuLUS9q23IvR1h40lv5gA=="
}

extract the data field becuase this is the Authorization header coming forward in the next POST calls.


Response is this when the customer has already provided feedback
{
    "status": 0,
    "message": "Your feedback has already been recorded. Thank you for your participation.",
    "data": 2
}



STEP 2 : POST call to the given endpoint with the Phone Number and Authorization Header to generate a OTP
Check if the status is 1 for success

POST https://ssvfurcity-api.sbmurban.org/ss/api/cf/generate-otp/{phoneNumber}
Header Authorization : from call 1
Authorization : KY2UZ5V2SnAaw6j9aQMu15c++rkUIPEA8xd1ZJ/JWe+quOZQA4qA9N11QcmQX1mA1usxfAkoUPgY0MiLeHV3uIa583NHWJAbJN++AzFhcCIyH3MoD30oKfCNOuy+wSa2ojx9bEIgE683AKDmwqE7DgBeupRO/BAygiyRj6zsNehZ7hbyzSZXtZEazJjt5iNTZF322tqNQxVbQIp8jLCe+LnmGgTU1WDhOL01z59nn8dz5DS9+wyP+dDLziuLUS9q23IvR1h40lv5gA==

{"status":1,"message":"OTP has been sent on your mobile no","data":1}



Take this INPUT from User
Location Name : TMB
Gender INPUT : Male or Female (check box)
Age from  (20 - 60) validation required here
OTP From user
---


Then at the END after validating all the inputs from the above please 
POST to the below endpoint with the below payload, and the Authorization Header

POST https://ssvfurcity-api.sbmurban.org/ss/api/cf/web/save
HEADER Authorization : call 1

Payload : 
{
    "m_ulb_id": "801583",
    "is_resident": "Yes",
    "location_name": "TMB", // From the INPUT Location string
    "res_phone": "9492504259", // INPUT Phone number 
    "res_title": "", // Empty for now 
    "res_name": "", // Empty for now 
    "res_age": 24, // From INPUT AGE
    "res_gender": "M", // From INPUT Gender M for Male and F for Female 
    "cf_date": "2026-04-26 15:25:26", // Current TimeStamp in this format
    "cf_response": [ // DO NOT CHANGE THIS cf_response pass it as it is ( HardCoded )
        {
            "FQ1": "HH",
            "FQ2": "YA",
            "FQ3": "SEG",
            "FQ4": "Y",
            "FQ5": "EX",
            "FQ6": "N",
            "FQ7": "VE",
            "FQ8": "NN",
            "FQ9": "VS",
            "FQ10": "Y_USED",
            "FQ11": "ULB",
            "FQ12": "OTHER",
            "FQ13": "5"
        }
    ],
    "ss_period": "2026", // Hardcoded
    "otp": "435432" // OTP From the INPUT
}
