import {min,max, re} from 'mathjs';
import { Dimensions,Alert } from 'react-native';
import {ECG} from '../GraphUtils/ECGTwo';
import Fili from 'fili';
import {RunningNormer} from '../BLEUtils/RunningNormer'
// This constant makes sure that values fall within the range 
//of values of the graph
const RANGE = 0.5; 


//Timer constants
const NoTimerSet = -1;
const TimerBegan = 0;
const TimerEnded = 1;

const NO_SIGNAL = 0;

export class GraphPlotter{
    
    constructor(){
        this.ECGDisplayValues = [];
        this.unSeenECGValues = [];
        
        this.ECGGraphValues = [];

        this.graphTimerState = NoTimerSet;
        this.isStreaming = false;
        this.ecg = new ECG();

        this.lowpassFilter = this.lowPassFilter();
        this.highpassFilter = this.highpassFilter();
        this.runningNormer = new RunningNormer()
        // this.highpassFilter = 
    }
 

    displayECGData(newECGReading){
        

        this.ECGDisplayValues.push(newECGReading);

        
        //Collect enough readings from the device in order
        //to notice details between heartbeat
        if(this.graphTimerState === NoTimerSet){
            this.graphTimerState = TimerBegan;


            setTimeout(()=>this.graphTimerState = TimerEnded,3000);
        }

        if(this.graphTimerState == TimerEnded){
            this.isStreaming = true;
            this.ECGGraphValues.shift();
            // this.ECGGraphValues.splice(0,10);
        }

        // this.ECGDisplayValues.push(newECGReading);



        const norm = this.normalize(newECGReading);
        const normer = this.runningNormer.norm_value(newECGReading)
        console.log("normalized",norm);
       const low =  this.lowpassFilter.singleStep(normer);
       const high = this.highpassFilter.singleStep(low)
        this.ECGGraphValues.push(high);
        // this.ecg.addECGValue(norm);

        //Filter the data that is outside of an ecg signal
        // if(newECGReading>= 1500 && newECGReading <= 2500){
        //     //Normalize the value
        //     const norm = this.normalize(newECGReading);
        //     console.log("normalized",norm);
        //     this.ecg.addECGValue(norm);
        // }else{
        //     this.ecg.addECGValue(NO_SIGNAL); 
        // }
        
        // const data = this.ecg.tick();

        // //When Tick returns undefined
        // if(data === undefined ){
        //     this.ECGGraphValues.push(NO_SIGNAL);

        // }else{
        //     this.ECGGraphValues.push(data[1])
        // }
       
        // let norm = 0;
        // if(newECGReading>= 1500 && newECGReading <= 2500){
        //     this.ECGGraphValues.push(this.normalize(newECGReading) * 2);
        // }else{
        //     this.ECGGraphValues.push(0);
        // }

        
        // console.log("this.ECGGraphValues",this.ECGGraphValues)

        return this.ECGGraphValues;
    }
   
    normalize(x){

        const normalizedECG = (x - min(this.ECGDisplayValues))/(max(this.ECGDisplayValues) - min(this.ECGDisplayValues));

        return isNaN(normalizedECG) || normalizedECG === Infinity ? 0 : normalizedECG;
    }

    lowPassFilter(){
        //  Instance of a filter coefficient calculator
var iirCalculator = new Fili.CalcCascades();


// calculate filter coefficients
var iirFilterCoeffs = iirCalculator.lowpass({
    order: 1, // cascade 3 biquad filters (max: 12)
    characteristic: 'bessel',
    Fs: 250, // sampling frequency
    Fc: 60, // cutoff frequency / center frequency for bandpass, bandstop, peak
    gain: 0, // gain for peak, lowshelf and highshelf
    preGain: false // adds one constant multiplication for highpass and lowpass
    // k = (1 + cos(omega)) * 0.5 / k = 1 with preGain == false
  });

// create a filte   r instance from the calculated coeffs
    return new Fili.IirFilter(iirFilterCoeffs);
    }
    highpassFilter(){
        //  Instance of a filter coefficient calculator
var iirCalculator = new Fili.CalcCascades();


// calculate filter coefficients
var iirFilterCoeffs = iirCalculator.highpass({
    order: 1, // cascade 3 biquad filters (max: 12)
    characteristic: 'bessel',
    Fs: 250, // sampling frequency
    Fc: 60, // cutoff frequency / center frequency for bandpass, bandstop, peak
    BW: 1, // bandwidth only for bandstop and bandpass filters - optional
    gain: 0, // gain for peak, lowshelf and highshelf
    preGain: false // adds one constant multiplication for highpass and lowpass
    // k = (1 + cos(omega)) * 0.5 / k = 1 with preGain == false
  });

// create a filte   r instance from the calculated coeffs
    return new Fili.IirFilter(iirFilterCoeffs);
    }
    
}