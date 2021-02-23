import React, {
    useState,
    useEffect,
  } from 'react';
  import {
    StyleSheet, Text, View,Image,
    Animated
  } from 'react-native';
import { BLESupport } from '../../model/BLEUtils/BLESupport';
import * as ScreenOrientation from 'expo-screen-orientation';
import {connect} from 'react-redux';
import { setConnectedDevice } from '../../redux/actions/DeviceActions/actions'
import ECGChart from '../../components/ECGGraph';
import { TouchableOpacity } from 'react-native-gesture-handler';
import GraphSettingsComponent from '../../components/GraphSettingsComponent'





function HorizontalMetrics(props) {
  const [runningState,setRunningState] = useState(false);
  const [visible, setVisible] = useState(false);
  const [bleSupport,setBleSupport] = useState(new BLESupport())


   
  useEffect(() => {
    const unsubscribe = props.navigation.addListener('blur', () => {
      ScreenOrientation.unlockAsync().then().catch();
      bleSupport.destroyBLE();
      
    });

   
    return unsubscribe;
  }, [props.navigation]);

    
  useEffect(() => {
    const unsubscribe = props.navigation.addListener('focus', () => {
       // lock screen orientation to landscape
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
    });

   
    // Return the function to unsubscribe from the event so it gets removed on unmount
    return unsubscribe;
  }, [props.navigation]);

  


   
  
    return (
      <View style={styles.container}>
        <View style={{flex:1,backgroundColor:"#FBB03B",flexDirection:"row",width:"100%"}}>
              <TouchableOpacity onPress={()=>props.navigation.goBack()} style={{flex:1,width:300,flexDirection:"row"}}>
              <Image  style={{flex:1,alignSelf:"center",width:93,height:70}} resizeMode="contain" source={require("../../assets/icons/Frame1.png")} />
               <Text  style={{fontSize:27,color:"#000000",
                       alignSelf:"center",flex:5,margin:2,marginTop:5,}}>
                       NumberOne AI
               </Text>
              </TouchableOpacity>
               <TouchableOpacity onPress={()=>{
                 props.connectedDevice.stopReadingECGData()
                 .then()
                 .catch()
                 .finally(()=>{
                  setVisible(!visible)
                 })
                 }} 
               style={{height:"100%",marginLeft:"52%",alignItems:"center",justifyContent:"center"}}>
                  <Text style={{fontSize:18,color:"#000000"}}>Graph Settings</Text>
               </TouchableOpacity>

           </View>
        <View style={{flex:4,width:"100%",margin:10}}><ECGChart  navigation={props.navigation} /></View>
          <GraphSettingsComponent setVisible={setVisible} visible={visible} navigation={props.navigation}/>
      </View>
    );
  }
  
  const styles = StyleSheet.create({
    scrollViewContainer: {
      height: 360,
      backgroundColor: '#fff',
    },
    container: {
      flex: 1,
      backgroundColor: '#fff',
      alignItems: 'center',
      justifyContent: 'center',
    },
  });

  const mapStateToProps = state =>({
    connectedDevice: state.devicesObject.connectedDevice,
  })
  export default connect(mapStateToProps,{setConnectedDevice})(HorizontalMetrics);
