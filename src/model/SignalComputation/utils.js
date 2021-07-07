const PERIOD = 0.003; //Defines the time interval the device collects data, unit is in seconds
NOTIFICATION_INTERVAL = 0.1; //Defines the time interval between device data broadcast in seconds
const SAMPLE_RATE =  1/PERIOD; //Sample rate = 1/PERIOD
const EXPECTED_VALUES_PER_NOTIFICATIONS = (NOTIFICATION_INTERVAL/PERIOD);

export const ECGUtils = {

    get_values_collected_at_time_x_in_string_batch:(batches,collectedInXSeconds = 5,dataCollectedInPeriod = 60)=>{
        let valuesInXSeconds = 0
        if(Array.isArray(batches) && typeof batches[0] === "string"){
            const result = [];

            batches.forEach((value)=>{
                const stringData =   value.split(",");
                if(stringData.length === 33){
                 stringData.forEach((d)=>{
                   result.push(parseInt(d))
                    })
                }
            })
            let notifications = batches.length;
            valuesInXSeconds = Math.round(((collectedInXSeconds/dataCollectedInPeriod) * notifications) * EXPECTED_VALUES_PER_NOTIFICATIONS) 
            console.log(`String Notifications:${notifications}, Value in Seconds: ${valuesInXSeconds}`)

        }else{
            throw new Error("This method only works with a string batch")
        }
        return valuesInXSeconds;
    },
    get_values_collected_at_time_x_in_number_batch:(batch = [],collectedInXSeconds = 5,dataCollectedInPeriod = 60)=>{
        let valuesInXSeconds = 0
        if(Array.isArray(batch) && typeof batch[0] === "number"){

            let notifications = batch.length/EXPECTED_VALUES_PER_NOTIFICATIONS;
            valuesInXSeconds = Math.round(((collectedInXSeconds/dataCollectedInPeriod) * notifications) * EXPECTED_VALUES_PER_NOTIFICATIONS) 
            console.log(`Number Notifications:${notifications}, Value in Seconds: ${valuesInXSeconds}`)

        }else{
            throw new Error("This method only works with a number batch")
        }
        return valuesInXSeconds;
    }
}