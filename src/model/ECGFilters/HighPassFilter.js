//explains steps: http://ems12lead.com/2014/03/10/understanding-ecg-filtering/#gref

import Fili from 'fili';

export class FilterECG{
    constructor(){}

    filter(raw_ecg_array){
        const highResultArray = this.apply_high_pass_filter(raw_ecg_array);
        
        return this.apply_low_pass_filter(highResultArray);
        // return normalizedecg;
    }

    /**
     * This high pass filter normalizes the ecg signal baseline
     * @param {*number} raw_ecg 
     */
    normalize_ecg(raw_ecg){
        var iirCalculator = new Fili.CalcCascades();
        // calculate filter coefficients
    var iirFilterCoeffs = iirCalculator.highpass({
        order: 2, // cascade 3 biquad filters (max: 12)
        characteristic: 'bessel',
        Fs: 250, // sampling frequency
        Fc:60, // cutoff frequency / center frequency for bandpass, bandstop, peak
        gain: 5, // gain for peak, lowshelf and highshelf
        preGain: true // adds one constant multiplication for highpass and lowpass
        // k = (1 + cos(omega)) * 0.5 / k = 1 with preGain == false
      });
    
    // create a filte   r instance from the calculated coeffs
        const filter = new Fili.IirFilter(iirFilterCoeffs);
    
        const result = filter.singleStep(raw_ecg);
    
        // console.log("High pass filter",result);
    
        return result;
        
    }

      /**
     * This high pass filter normalizes the ecg signal baseline
     * @param {*number} raw_ecg 
     */
    apply_high_pass_filter(raw_ecg_array){
        var iirCalculator = new Fili.CalcCascades();
        // calculate filter coefficients
    var iirFilterCoeffs = iirCalculator.highpass({
        order: 2, // cascade 3 biquad filters (max: 12)
        characteristic: 'butterworth',
        Fs: 250, // sampling frequency
        BW: 39.5,
        Fc: 0.5, // cutoff frequency / center frequency for bandpass, bandstop, peak
        gain: 5, // gain for peak, lowshelf and highshelf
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
        var iirCalculator = new Fili.CalcCascades();
        // calculate filter coefficients
    var iirFilterCoeffs = iirCalculator.lowpass({
        order: 2, // cascade 3 biquad filters (max: 12)
        characteristic: 'butterworth',
        BW: 39.5,
        Fs: 250, // sampling frequency
        Fc: 40, // cutoff frequency / center frequency for bandpass, bandstop, peak
        gain: 5, // gain for peak, lowshelf and highshelf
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
    notchFilter(normalizedECG){
        var iirCalculator = new Fili.CalcCascades();
        // calculate filter coefficients
    var iirFilterCoeffs = iirCalculator.bandstop({
        order: 2, // cascade 3 biquad filters (max: 12)
        characteristic: 'bessel',
        Fs: 250, // sampling frequency
        Fc: 60, // cutoff frequency / center frequency for bandpass, bandstop, peak
        BW: 3, // bandwidth only for bandstop and bandpass filters - optional
        gain: 5, // gain for peak, lowshelf and highshelf
        preGain: true // adds one constant multiplication for highpass and lowpass
        // k = (1 + cos(omega)) * 0.5 / k = 1 with preGain == false
      });
    
    // create a filte   r instance from the calculated coeffs
        const filter = new Fili.IirFilter(iirFilterCoeffs);
    
        const result = filter.singleStep(normalizedECG);
    
        console.log("High pass filter",result);
    
        return result;
        
    }
}
