//explains steps: http://ems12lead.com/2014/03/10/understanding-ecg-filtering/#gref

import Fili from 'fili';
import SG from 'ml-savitzky-golay-generalized'
import EventEmitter from 'events';



export class FilterECG extends EventEmitter{


    //Listener events
    static pick_a_filter_listener = "Filter Listener";

    //Order of the filters added
    static Filters_order = [];

    //Filters ids
    static Savitzky_Golay = "Savitzky_Golay";
    static Notch = "Notch Filter";
    static High_Pass_Filter = "High Pass Filter";
    static Low_Pass_Filter = "Low Pass Filter";


    //Parameters of the Savitzky-Golay Filter 
    static SavitzkyGolay_windowSize = 7;
    static SavitzkyGolay_derivative = 0;
    static SavitzkyGolay_polynomial= 3;


    //Parameters for High Pass Filter
    static HighPassFilter_order = 0;
    static HighPassFilter_characteristic = 'butterworth';
    static HighPassFilter_SamplingFrequency = 500;
    static HighPassFilter_CuttOffFrequency = 40;

    //Parameters for Low Pass Filter
    static LowPassFilter_order = 0;
    static LowPassFilter_characteristic = 'butterworth';
    static LowPassFilter_SamplingFrequency = 250;
    static LowPassFilter_CuttOffFrequency = 40;

    //Parameters for a notch Pass Filter
    static NotchFilter_order = 0;
    static NotchFilter_characteristic = 'butterworth';
    static NotchFilter_SamplingFrequency = 500;
    static NotchFilter_CuttOffFrequency = 180;
    static NotchFilter_Bandwidth = 100;

    constructor(){
        super();

    }

    static filter(raw_ecg_array){

        let filter_result = this.performFiltersInOrder(raw_ecg_array);

       
        return this.replace_unwanted(filter_result);
        // return normalizedecg;
    }

    static performFiltersInOrder(rawdata){
        let FiltteredData = rawdata;
        this.Filters_order.forEach((value)=>{
            if(value === this.Notch){
                FiltteredData =  this.apply_notchFilter(FiltteredData);
                console.log("apply_notchFilter")
            }

            if(value === this.High_Pass_Filter){
                FiltteredData =  this.apply_high_pass_filter(FiltteredData);
                console.log("apply_high_pass_filter")
            }

            if(value === this.Low_Pass_Filter){
                FiltteredData =  this.apply_low_pass_filter(FiltteredData);
                console.log("apply_low_pass_filter")
            }

            if(value === this.Savitzky_Golay){
                FiltteredData =  this.apply_Savitzky_Golay(FiltteredData);
                console.log("apply_Savitzky_Golay")
            }
        })
        return FiltteredData;
    }
    /**
     * This high pass filter normalizes the ecg signal baseline
     * @param {*number} raw_ecg 
     */
    get_peak(raw_ecg){
        const iirCalculator = new Fili.CalcCascades();
        // calculate filter coefficients
    var iirFilterCoeffs = iirCalculator.peak({
        order: 2, // cascade 3 biquad filters (max: 12)
        characteristic: 'butterworth',
        Fs: 250, // sampling frequency
        Fc:Math.sqrt(20), // cutoff frequency / center frequency for bandpass, bandstop, peak
        gain: 10, // gain for peak, lowshelf and highshelf
        // k = (1 + cos(omega)) * 0.5 / k = 1 with preGain == false
      });
    
    // create a filte   r instance from the calculated coeffs
        const filter = new Fili.IirFilter(iirFilterCoeffs);
    
        const result = filter.multiStep(raw_ecg);
    
        // console.log("High pass filter",result);
    
        return result;
        
    }

      /**
     * This high pass filter normalizes the ecg signal baseline
     * @param {*number} raw_ecg 
     */
   static apply_high_pass_filter(raw_ecg_array){
        // calculate filter coefficients
        const iirCalculator = new Fili.CalcCascades();

    var iirFilterCoeffs = iirCalculator.highpass({
        order: this.HighPassFilter_order, // cascade 3 biquad filters (max: 12)
        characteristic:this.HighPassFilter_characteristic,
        Fs: this.HighPassFilter_SamplingFrequency, // sampling frequency
        Fc: this.HighPassFilter_CuttOffFrequency, // cutoff frequency / center frequency for bandpass, bandstop, peak
        preGain: false // adds one constant multiplication for highpass and lowpass
        // k = (1 + cos(omega)) * 0.5 / k = 1 with preGain == false
      });
    
    // create a filte   r instance from the calculated coeffs
        const filter = new Fili.IirFilter(iirFilterCoeffs);
    
        const result = filter.multiStep(raw_ecg_array);
    
        // console.log("High pass filter",result);
    
        return result;
        
    }

    static apply_low_pass_filter(high_pass_result_array){
        const iirCalculator = new Fili.CalcCascades();
        // calculate filter coefficients
    var iirFilterCoeffs = iirCalculator.lowpass({
        order: this.LowPassFilter_order, // cascade 3 biquad filters (max: 12)
        characteristic: this.LowPassFilter_characteristic,
        Fs: this.LowPassFilter_SamplingFrequency, // sampling frequency
        Fc: this.LowPassFilter_CuttOffFrequency, // cutoff frequency / center frequency for bandpass, bandstop, peak
        preGain: false // adds one constant multiplication for highpass and lowpass
        // k = (1 + cos(omega)) * 0.5 / k = 1 with preGain == false
      });
    
    // create a filte   r instance from the calculated coeffs
        const filter = new Fili.IirFilter(iirFilterCoeffs);
    
        const result = filter.multiStep(high_pass_result_array);
    
        // console.log("High pass filter",result);
    
        return result;
        
    }


     /**
     * This high pass filter normalizes the ecg signal baseline
     * @param {*number} raw_ecg 
     */
    static apply_notchFilter(filteredECG){
        const iirCalculator = new Fili.CalcCascades();
        // calculate filter coefficients
    var iirFilterCoeffs = iirCalculator.bandstop({
        order: this.NotchFilter_order, // cascade 3 biquad filters (max: 12)
        characteristic: this.NotchFilter_characteristic,
        Fs: this.NotchFilter_SamplingFrequency, // sampling frequency
        Fc: this.NotchFilter_CuttOffFrequency, // cutoff frequency / center frequency for bandpass, bandstop, peak
        BW: this.NotchFilter_Bandwidth, // bandwidth only for bandstop and bandpass filters - optional
        preGain: false // adds one constant multiplication for highpass and lowpass
        // k = (1 + cos(omega)) * 0.5 / k = 1 with preGain == false
      });
    
    // create a filte   r instance from the calculated coeffs
        const filter = new Fili.IirFilter(iirFilterCoeffs);
    
        const result = filter.multiStep(filteredECG);
    
        // console.log("High pass filter",result);
    
        return result;
        
    }

    static apply_Savitzky_Golay(raw_ecg_list){
        const options = {
            windowSize: this.SavitzkyGolay_windowSize,
            derivative: this.SavitzkyGolay_derivative,
            polynomial: this.SavitzkyGolay_polynomial,
          };

          console.log("savitzky Options",JSON.stringify(options));
          
        return SG(raw_ecg_list,raw_ecg_list,options)
    }

    static set_Savitzky_Golay_Params(SavitzkyGolay_windowSize = this.SavitzkyGolay_windowSize,SavitzkyGolay_derivative = this.SavitzkyGolay_derivative,SavitzkyGolay_polynomial = this.SavitzkyGolay_polynomial){
        this.SavitzkyGolay_windowSize = SavitzkyGolay_windowSize;
        this.SavitzkyGolay_derivative = SavitzkyGolay_derivative;
        this.SavitzkyGolay_polynomial = SavitzkyGolay_polynomial;
    }
    static replace_unwanted(list = []){
        return list.map((value,index)=>{
            if(value === Infinity || value === -Infinity || isNaN(value)){
               return list[index] = 0;
            }else{
                return value;
            }
        })
    }
    
}
