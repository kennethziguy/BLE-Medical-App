import {combineReducers} from 'redux';
import {deviceReducer} from './deviceReducer';
import {authReducer} from './authReducer';
import {userDataReducer} from './userDataStorageReducer';
import {remoteUserDataReducer} from './remoteUserDataReducer';
import {appStateReducer} from './appStateReducer'
export const combinedReducers = combineReducers({
    devicesObject: deviceReducer,
    authRespObject:authReducer,
    userDataStorageObject:userDataReducer,
    remoteUserObject:remoteUserDataReducer,
    appStateObject:appStateReducer
})