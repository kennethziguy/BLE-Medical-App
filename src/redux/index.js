
import {applyMiddleware, compose, createStore} from 'redux';
import {combinedReducers} from './reducers';

//Used to persist states
import thunk from 'redux-thunk';
import { persistStore, persistReducer } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Reactotron from '../../reactotron'


const middleware = [thunk,Reactotron.createEnhancer()];
// persisit store 
const persistConfig = {
    key: 'root',
    storage:AsyncStorage,
    whitelist: ['authRespObject','userDataStorageObject']
  }
  

const persistedReducer = persistReducer(persistConfig, combinedReducers)


export const store = createStore(persistedReducer,compose(Reactotron.createEnhancer()));


export const persistor = persistStore(store)
