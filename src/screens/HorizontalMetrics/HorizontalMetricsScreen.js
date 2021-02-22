import React, {
    useState,
    useEffect,
  } from 'react';
  import {
    StyleSheet, Text, View,Image,
    Animated
  } from 'react-native';
import { BLESupport } from '../../model/BLEUtils/BLESupport';
import BLESampleRate from '../../model/BLEUtils/BLESampleRate';
import * as ScreenOrientation from 'expo-screen-orientation';
import {connect} from 'react-redux';
import { setConnectedDevice } from '../../redux/actions/DeviceActions/actions'
import ECGChart from '../../components/ECGGraph';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { Overlay,Slider,Button } from 'react-native-elements';




var hasSelectedSampleRate = false; 

function HorizontalMetrics(props) {
  const [runningState,setRunningState] = useState(false);
  const [visible, setVisible] = useState(false);
  const [sampleRate,setSampleRate] = useState(BLESampleRate.getSampleRate())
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

  


    //Components
    function GraphSettingsComponent(){
       //Methods
    const toggleOverlay = () => {
      setVisible(!visible);
  };
      return(
             
        <Overlay isVisible={visible} onBackdropPress={toggleOverlay} overlayStyle={{width:"70%",height:"70%"}}>
                <View style={{flex:1}}>
                  <Text style={{width:"30%",textAlign:"center"}}>Choose your sampling rate</Text>
                <Text style={{fontSize:62,width:"100%",textAlign:"center",margin:5}}>{sampleRate} seconds</Text>
                  <Slider
                    maximumValue={5}
                    minimumValue={0}
                    style={{margin:5}}
                    step={0.5}
                    value={sampleRate}
                    onValueChange={(value) =>{
                      setSampleRate(value)
                    }}
                    thumbStyle={{ height: 18, width: 18, backgroundColor: '#FBB03B' }}
                    thumbProps={{
                      Component: Animated.Image,
                      source: {
                        uri: 'https://s3.amazonaws.com/uifaces/faces/twitter/ladylexy/128.jpg',
                      },
                    }}
                    
                  />
                  <Button
                    title="Select"
                    containerStyle={{margin:24,marginLeft:100,marginRight:100,padding:10}}
                    onPress={()=>{
                      BLESampleRate.setSampleRate(sampleRate);
                      hasSelectedSampleRate = true;
                      setTimeout(()=>hasSelectedSampleRate = false,1000)
                      setVisible(!visible)    
                    }}
                  />
                  
                </View>
            </Overlay>
      )
    }
   
  
    return (
      <View style={styles.container}>
        <View style={{flex:1,backgroundColor:"#FBB03B",flexDirection:"row",width:"100%"}}>
              <Image style={{flex:1,alignSelf:"center",width:93,height:70}} resizeMode="contain" source={require("../../assets/icons/Frame1.png")} />
               <Text style={{fontSize:27,color:"#000000",
                       alignSelf:"center",flex:5,margin:2,marginTop:5,}}>
                       NumberOne AI
               </Text>
               <TouchableOpacity onPress={()=>{
                 props.connectedDevice.stopReadingECGData()
                 .then()
                 .catch()
                 .finally(()=>{
                  setVisible(!visible)
                 })
                 }} 
               style={{flex:1,alignSelf:"flex-end",width:100,height:70,marginRight:10,alignItems:"center",justifyContent:"center"}}>
                  <Text style={{fontSize:18,color:"#000000"}}>Sampling Rate</Text>
               </TouchableOpacity>

           </View>
        <View style={{flex:4,width:"100%",margin:10}}><ECGChart  navigation={props.navigation} sampleRate={hasSelectedSampleRate} /></View>
          <GraphSettingsComponent/>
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
