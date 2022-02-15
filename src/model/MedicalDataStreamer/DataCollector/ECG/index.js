import { store } from "../../../../redux";
import { generateUniqueID } from "../../../Utils/IDGenerator";
import { BatchCollectorObserverSubjectSingleton } from "./BatchCollectorObserver";

class ObserverList {
    constructor() {
        this.observerList = [];
    }

    add(obj) {
        return this.observerList.push(obj);
    }

    count() {
        return this.observerList.length;
    }

    get(index) {
        if (index > -1 && index < this.observerList.length) {
            return this.observerList[index];
        }
    }

    indexOf(obj, startIndex) {
        let i = startIndex;

        while (i < this.observerList.length) {
            if (this.observerList[i] === obj) {
                return i;
            }
            i++;
        }

        return -1;
    }

    removeAt(index) {
        this.observerList.splice(index, 1);
    }
    empty(){
        this.observerList.length = 0;
    }
}
 const FormatModelDataObserverSubjectSingleton = (()=>{
    
    const observers = new ObserverList();
    return{
        addObserver(observer) {
            observers.add(observer);
          },
          removeObserver(observer) {
            observers.removeAt(this.observers.indexOf(observer, 0));
          },
          notify(context) {
            const observerCount = observers.count();
            // console.log("observerCount",observerCount)
            for (let i = 0; i < observerCount; i++) {
              observers.get(i).update(context);
            }
          },
          resets(){
              observers.empty()
          }
    }
})()
export class FormatModelData{

    #firstBatch
    #secondBatch
    #elapsed_time_seconds
    constructor(){
        this.#firstBatch = null;
        this.#secondBatch = null;
        this.#elapsed_time_seconds = 0;
        BatchCollectorObserverSubjectSingleton.addObserver(this)
    }
    update(data){
        this._updateECGBatchList(data)
    }
   
    
    addFormattedDataObervser(context){
        FormatModelDataObserverSubjectSingleton.addObserver(context)
    }
    
    _updateECGBatchList(ecg5secondsBatch){
        if(this.#firstBatch === null ){
            let {data,startTime,endTime}  = ecg5secondsBatch;

            this.#firstBatch = {
                data:[...data],
                startTime:startTime,
                endTime:endTime
            };

        }else {
            let {data,startTime,endTime}  = ecg5secondsBatch;

            this.#secondBatch = {
                data:[...data],
                startTime:startTime,
                endTime:endTime
            };
         


        }
       
        this.#elapsed_time_seconds += 5;

        try{
            
        if(JSON.stringify(this.#firstBatch.data) !== JSON.stringify(this.#secondBatch.data)){
             
                const firstBatchArray = this.#firstBatch.data 
                const secondBatchArray = this.#secondBatch.data
                FormatModelDataObserverSubjectSingleton.notify({
                    data: firstBatchArray.concat(secondBatchArray),
                    sample_rate: parseInt(store.getState().userDataStorageObject.deviceInformation.sample_rate),
                    user_profile: store.getState().userDataStorageObject.userProfile
                })
                this.#firstBatch = this.#secondBatch;
                this.#secondBatch = null;
            }
        }catch(err){}

    }

    _notifyFormatDataObservers(processedData){
        
        
    }

    resets(){
        this.#firstBatch = null;
        this.#secondBatch = null;
        BatchCollectorObserverSubjectSingleton.removeObserver(this);
        FormatModelDataObserverSubjectSingleton.resets()
    }
}