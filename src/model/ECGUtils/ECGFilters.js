//explains steps: http://ems12lead.com/2014/03/10/understanding-ecg-filtering/#gref

import Fili from 'fili';
import SG from 'ml-savitzky-golay-generalized'



export class FilterECG{

    //Parameters of the Savitzky-Golay Filter savitzkyGolay_
    static SavitzkyGolay_windowSize = 7;
    static SavitzkyGolay_derivative = 0;
    static SavitzkyGolay_polynomial= 3;

    constructor(){
        this.iirCalculator = new Fili.CalcCascades();
        

    }

    static filter(raw_ecg_array){
        // const highpassFilterArray = this.apply_high_pass_filter(raw_ecg_array);
        // const lowpassFilterArray = this.apply_low_pass_filter(highpassFilterArray);
        
        // const dftMagnitude = util.fftMag(dftResult)
        // console.log("dftMagnitude",dftMagnitude)
        // console.log("this.Savitzky_Golay(raw_ecg_array)",this.Savitzky_Golay(raw_ecg_array))
        const filter_result = this.replace_unwanted(this.Savitzky_Golay(raw_ecg_array));
        return filter_result;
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
        order: 0, // cascade 3 biquad filters (max: 12)
        characteristic: 'butterworth',
        Fs: 500, // sampling frequency
        Fc: 180, // cutoff frequency / center frequency for bandpass, bandstop, peak
        preGain: false // adds one constant multiplication for highpass and lowpass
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
        order: 0, // cascade 3 biquad filters (max: 12)
        characteristic: 'butterworth',
        Fs: 250, // sampling frequency
        Fc: 40, // cutoff frequency / center frequency for bandpass, bandstop, peak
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
    notchFilter(filteredECG){
        // calculate filter coefficients
    var iirFilterCoeffs = this.iirCalculator.bandstop({
        order: 0, // cascade 3 biquad filters (max: 12)
        characteristic: 'butterworth',
        Fs: 500, // sampling frequency
        Fc: 180, // cutoff frequency / center frequency for bandpass, bandstop, peak
        BW: 100, // bandwidth only for bandstop and bandpass filters - optional
        preGain: true // adds one constant multiplication for highpass and lowpass
        // k = (1 + cos(omega)) * 0.5 / k = 1 with preGain == false
      });
    
    // create a filte   r instance from the calculated coeffs
        const filter = new Fili.IirFilter(iirFilterCoeffs);
    
        const result = filter.multiStep(filteredECG);
    
        // console.log("High pass filter",result);
    
        return result;
        
    }

    static Savitzky_Golay(raw_ecg_list){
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
