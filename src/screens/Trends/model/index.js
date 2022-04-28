export class TrendsDataManager{

    #jsonTrends = {}
    constructor(trendsData){
        //{"response_status": "ok", "user_trends": {"pvc_count": 0, "afib_seconds": 0}}
       
    }

    getPVCCount(){
        const {pvc_count=0} = this.#jsonTrends;
        return pvc_count
    }
    getAFIBCount(){
        const {afib_seconds=0} = this.#jsonTrends;
        return afib_seconds
    }

    setJsonTrends(trendsData){

        const {user_trends = {}} = trendsData
        this.#jsonTrends = user_trends    }
}