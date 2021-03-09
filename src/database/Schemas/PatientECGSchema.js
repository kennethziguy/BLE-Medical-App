export const PatientECGSchema = {
    $schema: "http://json-schema.org/draft-07/schema",
    $id: "http://example.com/example.json",
    type: "object",
    title: "A patient Live ECG Signal  schema",
    description: "This schema describes an event where a patient is doing a live ECG test",
    default: {},
    examples: [
        {
            rawECGValues: [],
            uploadData: [],
            date: 0,
            hasUploadedRawECG: false
        }
    ],
    required: [
        "rawECGValues",
        "uploadData",
        "date",
        "hasUploadedRawECG"
    ],
    properties: {
        rawECGValues: {
            $id: "#/properties/rawECGValues",
            type: "array",
            title: "The rawECGValues schema",
            description: "It stores the raw live ecg data of a patient",
            default: [],
            examples: [
                []
            ],
            additionalItems: true,
            items: {
                $id: "#/properties/rawECGValues/items",
                type:"number"
            }
        },
        uploadData: {
            $id: "#/properties/uploadData",
            type: "array",
            title: "The uploadData schema",
            description: "Stores the data that is to be uploaded to the database",
            default: [],
            example: [
                []
            ],
            additionalItems: true,
            items: {
                $id: "#/properties/uploadData/items",
                type:"number"
            }
        },
        date: {
            id: "#/properties/date",
            type: "integer",
            title: "The date schema",
            description: "Stores the timestamp of a particular session with a patient",
            default: 0,
            examples: [
                0
            ]
        },
        hasUploadedRawECG: {
            $id: "#/properties/hasUploadedRawECG",
            type: "boolean",
            title: "The hasUploadedRawECG schema",
            description: "A boolean variable to check if all the raw values of a live session has been uploaded to the database",
            default: false,
            examples: [
                false
            ]
        }
    },
    additionalProperties: true
}
