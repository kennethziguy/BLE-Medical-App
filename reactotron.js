import Reactotron,{openInEditor} from 'reactotron-react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { reactotronRedux } from 'reactotron-redux'



  
    const host = 'localhost';
    const reactotron = Reactotron
.setAsyncStorageHandler(AsyncStorage) // AsyncStorage would either come from `react-native` or `@react-native-community/async-storage` depending on where you get it from
.configure({ host: host}) // controls connection & communication settings
.use(reactotronRedux())
.use(openInEditor())
.useReactNative() // add all built-in react native plugins
.connect()// let's connect!

console.tron = Reactotron;

export default reactotron
  