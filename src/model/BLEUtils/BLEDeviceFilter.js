
export const addMetronomeDevice = (metronomeDeviceList,newDevice)=>{

        //Check if newDevice is in the list already
    const found = metronomeDeviceList.find(element =>element.id === newDevice.id)
    
    //return the new device to the list if the device is not in the list already
    if(found === undefined){  
        return newDevice;
    }
  
return null;
}

