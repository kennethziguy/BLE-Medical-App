//explains steps: http://ems12lead.com/2014/03/10/understanding-ecg-filtering/#gref

import Fili from 'fili';
import SG from 'ml-savitzky-golay-generalized'
import EventEmitter from 'events';




export const apply_highpass_butterworth_filter = (signal = [])=>{
      //  Instance of a filter coefficient calculator
var iirCalculator = new Fili.CalcCascades();
    // calculate filter coefficients
var iirFilterCoeffs = iirCalculator.highpass({
    order:2, // cascade 3 biquad filters (max: 12)
    characteristic: 'butterworth',
    Fs: 333, // sampling frequency
    Fc: 10, // cutoff frequency / center frequency for bandpass, bandstop, peak
    BW: 0, // bandwidth only for bandstop and bandpass filters - optional
    gain: 0, // gain for peak, lowshelf and highshelf
    preGain: false // adds one constant multiplication for highpass and lowpass
    // k = (1 + cos(omega)) * 0.5 / k = 1 with preGain == false
  });

// create a filter instance from the calculated coeffs
var iirFilter = new Fili.IirFilter(iirFilterCoeffs);

 const filteredPeak =  iirFilter.multiStep(signal)

 const final = filteredPeak.map((value)=>{
   return value * -1
 })

return final;
}

export const apply_SG_Smoothing = (data = []) =>{
  var options = {
    windowSize: 9,
    derivative: 0,
    polynomial: 5,
  };
  return SG(data, data.length, options);
}

export const calculate_heart_rate = (data =[])=>{

}

export const calculate_heart_rate_variability = (data =[])=>{
  
}