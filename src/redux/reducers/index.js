import {combineReducers} from 'redux';
import {deviceReducer} from './deviceReducer';
import {authReducer} from './authReducer'
export const combinedReducers = combineReducers({
    devicesObject: deviceReducer,
    authRespObject:authReducer
})