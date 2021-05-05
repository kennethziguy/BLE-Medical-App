import * as deviceActions from "../actions/DeviceActions/types";
import {addMetronomeDevice} from "../../model/BLEUtils/BLEDeviceFilter";
import {BLEDevice} from '../../model/BLEUtils/BLEDevice';
import { BLESupport } from "../../model/BLEUtils/BLESupport";
import { BLELongBackgroundTask } from "../../model/BLEUtils/BLELongBackgroundReading";
import { setDeviceInfoCharacteristics, setECGCharacteristics } from "../actions/DeviceActions/actions";

var connectingDeviceWithApp = false;

const stateObject = {
    devices:[],
    connectedDevice:null,
    selectedIndex: -1,
    characteristics:[],
    ecgCharacteristics:[],
    servicesList:[],
    isDeviceConnected:false,
    deviceInfoCharacteristics:[]
   
}

export const deviceReducer = (state = stateObject,action)=>{
    
    switch(action.type){
        case deviceActions.ADD_DEVICE:
           
            const currentState = {
                devices:[],
                connectedDevice:state.connectedDevice,
                selectedIndex: state.selectedIndex,
                characteristics:state.characteristics,
                isDeviceConnected:state.isDeviceConnected,
                ecgCharacteristics:state.ecgCharacteristics,
                servicesList:state.servicesList,
                deviceInfoCharacteristics:state.deviceInfoCharacteristics,
                
            }
            console.log("currentState",currentState)
            state.devices.forEach((device)=>currentState.devices.push(device));
           const uniqueDevice =  addMetronomeDevice(currentState.devices,action.newDevice)
            if(uniqueDevice instanceof BLEDevice){
                currentState.devices.push(action.newDevice);
            }
           
            state = currentState;
            break;
        case deviceActions.GET_DEVICE_AT_INDEX:
            if( action.index !== -1){
                // Make sure we do not create multiple instance of the same metronome device
                if(state.connectedDevice === null ){ 
                    state.connectedDevice = state.devices[action.index];
                    state.selectedIndex = 0;
                    state.devices = swapPositions(state.devices,0,action.index);
                    state.characteristics = [];
                    state.isDeviceConnected = false;
                    state.ecgCharacteristics = [];
                    state.servicesList = [];
                    state.deviceInfoCharacteristics = [];
                }
                
            }else{
                state.connectedDevice = null;
                state.selectedIndex = -1;
                state.devices = state.devices;
                state.characteristics = [];
                state.isDeviceConnected = false;
                state.ecgCharacteristics= [];
                state.servicesList = [];
                state.deviceInfoCharacteristics = [];
                      
                
            }

            
            state = Object.assign({},state);
            break;
        case deviceActions.GET_DEVICE_CHARACTERISTICS:
                const characteristicState = {
                    devices: state.devices,
                    connectedDevice:state.connectedDevice,
                    selectedIndex:state.selectedIndex,
                    characteristics:action.characteristics,
                   isDeviceConnected:state.isDeviceConnected,
                   ecgCharacteristics:state.ecgCharacteristics,
                   servicesList:state.servicesList,
                   deviceInfoCharacteristics:state.deviceInfoCharacteristics,
                    
                }
               
                state = characteristicState;
                break;
            case deviceActions.GET_DEVICE_ECG_CHARACTERISTICS:
                    const ecgCharacteristicState = {
                        devices: state.devices,
                        connectedDevice:state.connectedDevice,
                        selectedIndex:state.selectedIndex,
                        characteristics:state.characteristics,
                       isDeviceConnected:state.isDeviceConnected,
                        ecgCharacteristics:action.ecgCharacteristics,
                        servicesList:state.servicesList,
                        deviceInfoCharacteristics:state.deviceInfoCharacteristics,
                    }
                    console.log("action.ecgCharacteristics",action.ecgCharacteristics)
                   
                    state = ecgCharacteristicState;
                    break;
            case deviceActions.SET_IS_DEVICE_CONNECTED:
                    const hasDeviceConnectedState = {
                        devices: state.devices,
                        connectedDevice:state.connectedDevice,
                        selectedIndex:state.selectedIndex,
                        characteristics:state.characteristics,
                        isDeviceConnected:action.deviceConnected,
                        ecgCharacteristics:state.ecgCharacteristics,
                        servicesList:state.servicesList,
                        deviceInfoCharacteristics:state.deviceInfoCharacteristics,
                        
                    }
                    connectingDeviceWithApp = action.deviceConnected;
                    state = hasDeviceConnectedState;
                    break;
            case deviceActions.GET_DEVICE_SERVICES:
                       if(state.servicesList.length === 0){
                        const devicesServicesState = {
                            devices: state.devices,
                            connectedDevice:state.connectedDevice,
                            selectedIndex:state.selectedIndex,
                            characteristics:state.characteristics,
                            isDeviceConnected:state.isDeviceConnected,
                            ecgCharacteristics:state.ecgCharacteristics,
                            servicesList:action.servicesList,
                            deviceInfoCharacteristics:state.deviceInfoCharacteristics,
                            
                        }
                        state = devicesServicesState;
                        // updateCharacteristics(action.servicesList)
                        break;
                       }
                        break;   
                case deviceActions.GET_DEVICE_INFO_CHARACTERISTICS:
                                    const deviceInfosState = {
                                        devices: state.devices,
                                        connectedDevice:state.connectedDevice,
                                        selectedIndex:state.selectedIndex,
                                        characteristics:state.characteristics,
                                        isDeviceConnected:state.isDeviceConnected,
                                        ecgCharacteristics:state.ecgCharacteristics,
                                        deviceInfoCharacteristics:action.deviceInfoCharacteristics,
                                        servicesList:action.servicesList
                                        
                                    }
            
                                    //Update the characteristics
                                   
                                    state = deviceInfosState;
                                    console.log("action.deviceInfoCharacteristics",action.deviceInfoCharacteristics)

                                    // updateCharacteristics(action.servicesList)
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
  
  function updateCharacteristics(services = []){
   

    // services[2].characteristics().then((ecgCharacs)=>{
    //     return services[3].characteristics().then((deviceInfoCharacs)=>{
    //         console.log("ecgCharacs",ecgCharacs)
    //         console.log("deviceInfoCharacs",deviceInfoCharacs)
    //         setECGCharacteristics(ecgCharacs)
    //         setDeviceInfoCharacteristics(deviceInfoCharacs)
    //     })
    // })
    BLELongBackgroundTask.readECGSignalInBackground(bleplxDevice,props.token,props.characteristics,props.deviceInformation,props.appVersion).then().catch()

   const subscription =  services[2].monitorCharacteristic("2c40e8d3-c84f-4528-9261-81a40fdcc8b7",(err,charac)=>{
            if(connectingDeviceWithApp === false){
                subscription.remove()
                const subs = charac._manager._activeSubscriptions;
                for(const listener in charac._manager._activeSubscriptions){
                    subs[listener].remove();
                }
                
                // charac._manager.destroy()
               
            }  
        if(err){
            
            console.log("desiredCharacteristics listener",JSON.stringify(err));

        } 
        
           console.log("charac",charac.value)                
    },"ECG_Monitoring");


    
  }