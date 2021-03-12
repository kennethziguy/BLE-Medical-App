import {combineReducers} from 'redux';
import {deviceReducer} from './deviceReducer';
import {authReducer} from './authReducer';
import {userDataReducer} from './userDataStorageReducer';

export const combinedReducers = combineReducers({
    devicesObject: deviceReducer,
    authRespObject:authReducer,
    userDataStorageObject:userDataReducer
})