import * as deviceActions from "../actions/DeviceActions/types";
import {addMetronomeDevice} from "../../model/BLEUtils/BLEDeviceFilter";
import * as DeviceUtils from '../../model/Utils/DeviceUtils'

const stateObject = {
    devices:[],
    connectedDevice:null,
    selectedIndex: -1,
    isDeviceConnected:false,
   
}

export const deviceReducer = (state = stateObject,action)=>{
    
    switch(action.type){
        case deviceActions.ADD_DEVICE:
           
            const currentState = {
                devices:[],
                connectedDevice:state.connectedDevice,
                selectedIndex: state.selectedIndex,
                isDeviceConnected:state.isDeviceConnected,
                
            }
            // console.log("currentState",currentState)
            state.devices.forEach((device)=>currentState.devices.push(device));
           const uniqueDevice =  addMetronomeDevice(currentState.devices,action.newDevice)
            if(uniqueDevice !== null && uniqueDevice !== undefined){
                currentState.devices.push(action.newDevice);
            }
           
            state = currentState;
            break;
        case deviceActions.GET_DEVICE_AT_INDEX:
            if( action.index !== -1){
                console.log("state.connectedDevice ",state.connectedDevice )
                // Make sure we do not create multiple instance of the same metronome device
                if(state.isDeviceConnected === false ){ 
                    state.connectedDevice = state.devices[action.index];
                    state.selectedIndex = 0;
                    state.devices = swapPositions(state.devices,0,action.index);
                    state.isDeviceConnected = false;
                }
                
            }else{
                state.connectedDevice = null;
                state.selectedIndex = -1;
                state.devices = state.devices;
                state.isDeviceConnected = false;
                
                      
                
            }

            
            state = Object.assign({},state);
            break;
            case deviceActions.SET_IS_DEVICE_CONNECTED:
                    const hasDeviceConnectedState = {
                        devices: state.devices,
                        connectedDevice:state.connectedDevice,
                        selectedIndex:state.selectedIndex,
                        isDeviceConnected:action.deviceConnected,
                        
                    }
                    connectingDeviceWithApp = action.deviceConnected;
                    state = hasDeviceConnectedState;
                    break;
             
                
        default:
            return state;
    }


    return state;
}

function swapPositions(array, a ,b){
  
    [array[a], array[b]] = [array[b], array[a]];
    
    return array
  }
  
  