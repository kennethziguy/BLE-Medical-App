
const BASE_URL = "http://api.numberone.ai/";
const BATCH_ENDPOINT = "/metronome/patient/ingest";


export default class RemoteDatabase{

    

    static async save_batch(batch = {}){
        const tempBatch = JSON.stringify(batch);
        const endpointForSavingBatch = BASE_URL + BATCH_ENDPOINT;
        return await fetch(endpointForSavingBatch,{
            method: 'POST',
            headers:{
                'Content-Type': 'application/json'
            },
            body: tempBatch
        })
    }
}