export  const  CollectionNamesSchema = {
    "$schema": "http://json-schema.org/draft-04/schema#",
    "type": "object",
    "properties": {
      "device_version": {
        "type": "integer"
      },
      "app_version": {
        "type": "integer"
      },
      "sequence_id": {
        "type": "string"
      },
      "record_start_time": {
        "type": "integer"
      },
      "record_end_time": {
        "type": "integer"
      },
      "gmt_offset": {
        "type": "integer"
      },
      "bios": {
        "type": "object",
        "properties": {
          "ecg_0": {
            "type": "object",
            "properties": {
              "sample_rate": {
                "type": "integer"
              },
              "signals": {
                "type": "string"
              },
              "format": {
                "type": "string"
              }
            },
            "required": [
              "sample_rate",
              "signals",
              "format"
            ]
          }
        },
        "required": [
          "ecg_0"
        ]
      }
    },
    "required": [
      "device_version",
      "app_version",
      "sequence_id",
      "record_start_time",
      "record_end_time",
      "gmt_offset",
      "bios"
    ]
  }