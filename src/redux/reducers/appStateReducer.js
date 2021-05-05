import { BleManager } from "react-native-ble-plx";
import * as appStateActionTypes from "../actions/AppState/type";
import { setConnectedDevice } from "../actions/DeviceActions/actions";


const stateObject = {
    hasInternet:true,
    BLEManager:null
}

export  const appStateReducer = (state = stateObject,action)=>{

    switch(action.type){
        case appStateActionTypes.UPDATE_INTERNET_STATE:
            const currentState = {
            hasInternet:action.hasInternet,
            BLEManager:state.BLEManager
            }
          
            
            //Save the session token locally using async storage first
            state = currentState;
            break;
        case appStateActionTypes.SET_BLE_STACK:
            if(state.BLEManager === null){
                const manager = new BleManager({
                    restoreStateIdentifier: 'bleManagerRestoredState',
                    restoreStateFunction: (bleRestoredState) => {
                        console.log("bleRestoredState",bleRestoredState)
                      if (bleRestoredState == null) {
                        setConnectedDevice(-1)
                      } else {
                          console.log("bleRestoredState.connectedPeripherals",bleRestoredState.connectedPeripherals)
                          setConnectedDevice(bleRestoredState.connectedPeripherals)
                        // BleManager was restored. Check `bleRestoredState.connectedPeripherals` property.
                      }
                    }
                  })
    
                    
                  const finalState = {
                    hasInternet:state.hasInternet,
                    BLEManager:manager
                    }
                  
                    
                    //Save the session token locally using async storage first
                    state = finalState;
            }
        default:
            return state;
    }

    return state;
}