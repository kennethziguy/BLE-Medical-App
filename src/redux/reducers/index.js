import {combineReducers} from 'redux';
import {deviceReducer} from './deviceReducer';
import {authReducer} from './authReducer';
import {userDataReducer} from './userDataStorageReducer';
import {providerReducer} from './userDataStorageReducer';
import {remoteUserDataReducer} from './remoteUserDataReducer';
import {appStateReducer} from './appStateReducer'
import {biometricPartsReducer} from './biometricsReducer'
import { signalcomputationReducer } from './signalcomputationReducer';
import { userSocketReducer } from './userSocketReducer';
import { firebasePushNotificationReducer } from './firebasePushNotificationReducer';
import { myPatientReducer } from '../ProviderRedux/Patient/reducers/myPatientReducer';
export const combinedReducers = combineReducers({
    devicesObject: deviceReducer,
    authRespObject:authReducer,
    userDataStorageObject:userDataReducer,
    remoteUserObject:remoteUserDataReducer,
    appStateObject:appStateReducer,
    biometricParts:biometricPartsReducer,
    providerReducer:providerReducer,
    signalCompuationReducer:signalcomputationReducer,
    userSocketReducer:userSocketReducer,
    firebasePushNotificationDataReducer:firebasePushNotificationReducer,
    myPatientReducer:myPatientReducer
})