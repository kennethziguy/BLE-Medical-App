import * as actions from './types';
import {store} from '../../index';

export const addDevice = (newDevice)=>{

    store.dispatch({
        type: actions.ADD_DEVICE,
        newDevice : newDevice
        
    })
}
export const removeAllDevices = ()=>{

    store.dispatch({
        type: actions.REMOVE_ALL_DEVICES,
        
    })
}

export const setConnectedDevice = (index)=>{
    store.dispatch({
        type:actions.GET_DEVICE_AT_INDEX,
        index:index
    })
}

export const isCollectingDeviceData = (isCollecting)=>{
    store.dispatch({
        type:actions.IS_COLLECTING_DATA,
        isCollectingData:isCollecting
    })
}




export const deviceIsConnected = (isDeviceConnected)=>{

    store.dispatch({
        type:actions.SET_IS_DEVICE_CONNECTED,
        deviceConnected:isDeviceConnected
    })
}






