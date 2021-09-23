import React,{useRef} from 'react';
import {connect} from 'react-redux';
import { Text, FlatList,Dimensions } from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import {setConnectedDevice,addDevice, deviceIsConnected} from '../redux/actions/DeviceActions/actions';
import { scale } from 'react-native-size-matters';
import  {diconnectFromDevice} from '../model/Utils/DeviceUtils'
import { store } from '../redux';

function BLEDevicesList(props){
  const ListRef = useRef(null);
  const {height} = Dimensions.get("screen")

  const {
    setDevice,
  } = props.parentProps;

  function getDeviceID(item){
    try{
      const localNameID = item.advertising.localName.split(" ")[1];
      const nameID = item.name.split(" ")[1];
      
      if(typeof localNameID === "string" && localNameID.length > 2){
        return localNameID
      }else if(typeof nameID === "string" && nameID.length > 2){
        return nameID
      }else{
       return item.id
      }
    	
    }catch(err){
      return item.id
    }
  }

    function getDeviceName(item){
      try{
        const localName = item.advertising.localName.split(" ")[0];
        const name = item.name.split(" ")[0];
        
        if(typeof localName === "string"){
          return localName
        }else{
          return name
        }
        
      }catch(err){
        return "Centre"
      }
    }




    const renderItem = ({ item, index }) => (

      <TouchableOpacity style={{flex:1,borderBottomColor:"black",
          padding:scale(10),margin:scale(10),backgroundColor:index === props.selectedIndex?"#8DC9AA":"#FFFFFF",borderRadius:scale(10)}}
      onPress={()=>{
        if(props.selectedIndex === parseInt(index) ){

          ListRef.current.scrollToOffset({'offset':0})
         

          if(props.isDeviceConnected === true){
            diconnectFromDevice(item.id)
          }else{
            deviceIsConnected(false)
            setConnectedDevice(-1)
          }
        }else{
          ListRef.current.scrollToOffset({'offset':parseInt(index)})
          setConnectedDevice(parseInt(index));
          
        }

        setDevice(props.devicesList[index]);

      
        }} >
        <Text style={{flex:1,fontSize:scale(18),color:"black"}} numberOfLines={1}
        ellipsizeMode="tail">Device Id:{getDeviceID(item)}</Text>
        <Text style={{flex:1,fontSize:scale(12)}}>name: {getDeviceName(item)}</Text>
      </TouchableOpacity> 
    );
     
        return(
    
            <FlatList
              data={props.devicesList}
              renderItem={renderItem}
              keyExtractor={item => item === null || item === undefined?null:item.id}
              style={{minHeight:scale(height * (1/3.3))}}
              ref={ListRef}
            />
        )
    }
   const mapStateToProps = state =>({
    devicesList: state.devicesObject.devices,
    selectedIndex: state.devicesObject.selectedIndex,
    isDeviceConnected:state.devicesObject.isDeviceConnected,

   }) 
export default connect(mapStateToProps,{addDevice,deviceIsConnected})(BLEDevicesList);