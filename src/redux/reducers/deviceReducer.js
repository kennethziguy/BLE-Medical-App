import * as deviceActions from "../actions/DeviceActions/types";
import {addMetronomeDevice} from "../../model/BLEUtils/BLEDeviceFilter";
import {BLEDevice} from '../../model/BLEUtils/BLEDevice';
import { BLESupport } from "../../model/BLEUtils/BLESupport";
import { BLELongBackgroundTask } from "../../model/BLEUtils/BLELongBackgroundReading";


const stateObject = {
    devices:[],
    connectedDevice:null,
    selectedIndex: -1
}

export const deviceReducer = (state = stateObject,action)=>{

    switch(action.type){
        case deviceActions.ADD_DEVICE:
            const currentState = {
                devices: [],
                connectedDevice:null,
                selectedIndex: -1
            }
            state.devices.forEach((device)=>currentState.devices.push(device));

            addMetronomeDevice(currentState.devices,action.newDevice);
            
            state = currentState;
            break;
        case deviceActions.GET_DEVICE_AT_INDEX:
            if( action.index !== -1){
                const newDevice = new BLEDevice(state.devices[action.index])
                // Make sure we do not create multiple instance of the same metronome device
                if(state.connectedDevice === null ||newDevice.getDeviceID() !== state.connectedDevice.getDeviceID()){ 
                    state.connectedDevice = newDevice;
                    state.selectedIndex = 0;
                    state.devices = swapPositions(state.devices,0,action.index)
                }
                
            }else{
                state.connectedDevice = null;
                state.selectedIndex = -1;
                // BLELongBackgroundTask.notificationForStoppingECGBackgroundCollection()
                BLELongBackgroundTask.stopECGBackgroundCollection()
                
            }

            
            state = Object.assign({},state);
            
        default:
            return state;
    }

    return state;
}

function swapPositions(array, a ,b){
  
    [array[a], array[b]] = [array[b], array[a]];
    
    return array
  }
  