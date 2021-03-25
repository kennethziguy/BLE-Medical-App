// HR: https://www.ems1.com/ems-products/education/videos/how-to-calculate-heart-rate-with-6-second-ecg-strip-e5SGTAEswdiADRnT/ 
// https://i.stack.imgur.com/qRWoV.png
// https://stackoverflow.com/questions/22583391/peak-signal-detection-in-realtime-timeseries-data/22640362#22640362
// HRV: https://imotions.com/blog/heart-rate-variability/

//High Blood Pressure: https://www.omnicalculator.com/health/mean-arterial-pressure#:~:text=To%20calculate%20the%20MAP%2C%20you,%2C%20and%20DBP%20%3D%2080%20mmHg.
// https://www.youtube.com/watch?v=XiVpku0vjLU
//https://www.ncbi.nlm.nih.gov/books/NBK268/
//https://www.hypertension.qc.ca/gestion/calcul_moyenne_en.pdf
//https://github.com/jeya-maria-jose/Cuff_less_BP_Prediction
//http://www.scielo.org.co/scielo.php?script=sci_arttext&pid=S1909-36672014000200002
//https://journals.sagepub.com/doi/pdf/10.1177/1687814016653689

import { mean} from 'mathjs';
import { Slayer } from 'slayer';
const slayer = require("slayer")

const NoTimerSet = -1;
const TimerBegan = 0;
const TimerEnded = 1;

export class ECGToolBoxCalculator{
    #rawSignal
    #HR
    #HRV
    #threeSecond_raw_signal
    #sixSecond_raw_signal
    #sixSecondtimer
    #threeSecondtimer

    constructor(){
        this.#sixSecondtimer = NoTimerSet;
        this.#threeSecondtimer = NoTimerSet;
        this.#HR = 0;
        this.#HRV = 0;
        this.#rawSignal = [];
        this.#threeSecond_raw_signal = [];
        this.#sixSecond_raw_signal = []
    }

    collectRawSignal(raw_signal = []){
        if(this.#sixSecond_raw_signal.length === 0 && this.#threeSecond_raw_signal.length === 0){
            this.#sixSecondtimer = TimerBegan;
            this.#threeSecondtimer = TimerBegan
            setTimeout(()=>this.#threeSecondtimer = TimerEnded,3000)
            setTimeout(()=>this.#sixSecondtimer = TimerEnded,6000)
            
        }
        if(this.#threeSecondtimer !== TimerEnded){
            this.#threeSecond_raw_signal.push(...raw_signal);
        }

        if(this.#sixSecondtimer === TimerEnded){
            this.#sixSecondtimer = NoTimerSet;
            this.#threeSecondtimer = NoTimerSet;
            this.get_R_peaks(this.#threeSecond_raw_signal,this.#sixSecond_raw_signal)
            this.#threeSecond_raw_signal.length = 0;
            this.#sixSecond_raw_signal.length = 0;
        }else{
            this.#sixSecond_raw_signal.push(...raw_signal)
        }
        
    }


    detectPeaks(data, delta){

        var peaks = [],
        valleys = [];
    
        var min = Infinity,
        max = -Infinity,
        minPosition = Number.NaN,
        maxPosition = Number.NaN;
    
        var lookForMax = true;
    
        var current;
        for(var i=0; i < data.length; i++){
            current = data[i];
            if (current > max){
                max = current;
                maxPosition = i;
            }
            if (current < min){
                min = current;
                minPosition = i;
            }
    
            if (lookForMax){
                if (current < max - delta){
                    peaks.push({ "position" : maxPosition, "value" : max});
                    min = current;
                    minPosition = i;
                    lookForMax = false;
                }
            }
            else {
                if (current > min + delta) {
                    valleys.push({"position" : minPosition, "value" : min});
                    max = current;
                    maxPosition = i;
                    lookForMax = true;
                }
            }
        }
        return {"peaks" : peaks, "valleys" : valleys};
    }

    get_R_peaks(threeSecond_raw_signal = [],sixSecond_raw_signal = []){     
        return slayer().fromArray(threeSecond_raw_signal).then(spikes => {
            const R_peaks = [];
            spikes.forEach((value)=>{
                R_peaks.push(value.y)
            })
            const middle = mean(R_peaks);
            console.log("first spikes",spikes)
            console.log("middle",middle)
            return slayer({minPeakHeight:middle}).fromArray(sixSecond_raw_signal) 
        }).then((spikes)=>{
            const R_peaks = [];
            spikes.forEach((value)=>{
                R_peaks.push(value.y)
            })
            this.updateHR(R_peaks)
            this.updateHRV(R_peaks)
        })
      
    }

    updateHR(RPeaks = []){
        if(RPeaks.length > 0){
            this.#HR = RPeaks.length * 10; 
        }
    }

    updateHRV(RPeaks = []){
     if(RPeaks.length > 0){
        const intervalList = [];
        RPeaks.map((currentPeak,position,array)=>{
            const nextPeak = array[position + 1];
            

            if(nextPeak !== undefined){
                intervalList.push(Math.abs(currentPeak - nextPeak))
            }
        })

        const innerInterval = [] //Stores a list of (RR Interval i - RR Interval i+1)²
        intervalList.map((currentInterval,position,array)=>{
            const nextInterval = array[position + 1];
            

            if(nextInterval !== undefined){
                innerInterval.push(Math.pow(currentInterval - nextInterval,2))
            }
        })

        this.#HRV = RPeaks.length < 2? 0:Math.round(Math.sqrt(mean(innerInterval))); //RMSSD result
     }
    }

    getHeartRate(){
        return this.#HR;
    }

    getHeartRateVariability(){
        return this.#HRV;
    }
}