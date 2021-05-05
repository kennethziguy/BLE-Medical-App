import * as actions from './types';
import {store} from '../../index';

export const addDevice = (newDevice)=>{

    store.dispatch({
        type: actions.ADD_DEVICE,
        newDevice : newDevice
        
    })
}

export const setConnectedDevice = (index)=>{
    store.dispatch({
        type:actions.GET_DEVICE_AT_INDEX,
        index:index
    })
}

export const setCharacteristics = (characteristics = [])=>{
    store.dispatch({
        type:actions.GET_DEVICE_CHARACTERISTICS,
        characteristics:characteristics
    })
}


export const deviceIsConnected = (isDeviceConnected)=>{

    console.log("deviceIsConnected reducer method",isDeviceConnected)
    store.dispatch({
        type:actions.SET_IS_DEVICE_CONNECTED,
        deviceConnected:isDeviceConnected
    })
}

export const setECGCharacteristics = (charac )=>{
    store.dispatch({
        type:actions.GET_DEVICE_ECG_CHARACTERISTICS,
        ecgCharacteristics:charac
    })
}

export const setDeviceServices = (services = [])=>{
    store.dispatch({
        type:actions.GET_DEVICE_SERVICES,
        servicesList:services
    })
}

export const setDeviceInfoCharacteristics = (characs = [])=>{
    store.dispatch({
        type:actions.GET_DEVICE_INFO_CHARACTERISTICS,
        deviceInfoCharacteristics:characs
    })
}



