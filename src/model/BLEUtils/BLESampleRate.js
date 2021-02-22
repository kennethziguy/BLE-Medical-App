
export default class BLESampleRate{

    static #SampleRate = 3;
    static #PreviousSampleRate = this.#SampleRate;
    
    static getSampleRate(){
        return this.#SampleRate;
    }
    static getSampleRateInMills(){
        return this.#SampleRate * 1000;
    }

    static setSampleRate(new_sample_rate){
        if(new_sample_rate>=0 && new_sample_rate<= 10){
            this.#PreviousSampleRate  = this.#SampleRate;
            this.#SampleRate = new_sample_rate;
        }else{
            throw new Error("Invalid sample rate " + new_sample_rate)
        }
       
    }

    //This method must be called once
    static wasSampleRateUpdated(){
        if(this.#SampleRate === this.#PreviousSampleRate){
            return false;
        }else{
            this.#PreviousSampleRate  = this.#SampleRate;
            return true;
        }
            
    }

}