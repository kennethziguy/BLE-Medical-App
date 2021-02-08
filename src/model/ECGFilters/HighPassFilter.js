//explains steps: http://ems12lead.com/2014/03/10/understanding-ecg-filtering/#gref

import Fili from 'fili';


const Low_Cut_Off_Frequency = 40;
const High_Cut_Off_Frequency = 0.5;

export class FilterECG{
    constructor(){
        this.iirCalculator = new Fili.CalcCascades();
        

    }

    filter(raw_ecg_array){
        const peak = this.get_peak(raw_ecg_array)
        const highpassFilterArray = this.apply_high_pass_filter(raw_ecg_array);
        const lowpassFilterArray = this.apply_low_pass_filter(highpassFilterArray);
        // const notch = this.notchFilter(lowpassFilterArray);
        // console.log("notch",notch)
        return lowpassFilterArray;
        // return normalizedecg;
    }

    /**
     * This high pass filter normalizes the ecg signal baseline
     * @param {*number} raw_ecg 
     */
    get_peak(raw_ecg){
        // calculate filter coefficients
    var iirFilterCoeffs = this.iirCalculator.peak({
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
    apply_high_pass_filter(raw_ecg_array){
        // calculate filter coefficients
    var iirFilterCoeffs = this.iirCalculator.highpass({
        order: 2, // cascade 3 biquad filters (max: 12)
        characteristic: 'butterworth',
        Fs: 250, // sampling frequency
        Fc: 0.5, // cutoff frequency / center frequency for bandpass, bandstop, peak
        preGain: true // adds one constant multiplication for highpass and lowpass
        // k = (1 + cos(omega)) * 0.5 / k = 1 with preGain == false
      });
    
    // create a filte   r instance from the calculated coeffs
        const filter = new Fili.IirFilter(iirFilterCoeffs);
    
        const result = filter.multiStep(raw_ecg_array);
    
        // console.log("High pass filter",result);
    
        return result;
        
    }

    apply_low_pass_filter(high_pass_result_array){
        // calculate filter coefficients
    var iirFilterCoeffs = this.iirCalculator.lowpass({
        order: 2, // cascade 3 biquad filters (max: 12)
        characteristic: 'butterworth',
        Fs: 250, // sampling frequency
        Fc: 40, // cutoff frequency / center frequency for bandpass, bandstop, peak
        preGain: true // adds one constant multiplication for highpass and lowpass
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
    notchFilter(filteredECG){
        // calculate filter coefficients
    var iirFilterCoeffs = this.iirCalculator.bandstop({
        order: 2, // cascade 3 biquad filters (max: 12)
        characteristic: 'butterworth',
        Fs: 250, // sampling frequency
        Fc: Math.sqrt(20), // cutoff frequency / center frequency for bandpass, bandstop, peak
        BW: 39.5, // bandwidth only for bandstop and bandpass filters - optional
        preGain: true // adds one constant multiplication for highpass and lowpass
        // k = (1 + cos(omega)) * 0.5 / k = 1 with preGain == false
      });
    
    // create a filte   r instance from the calculated coeffs
        const filter = new Fili.IirFilter(iirFilterCoeffs);
    
        const result = filter.multiStep(filteredECG);
    
        // console.log("High pass filter",result);
    
        return result;
        
    }
}
