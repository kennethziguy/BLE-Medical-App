import React,{useRef} from 'react';
import {connect} from 'react-redux';
import { Text, FlatList,Dimensions } from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import {setConnectedDevice,addDevice, deviceIsConnected} from '../redux/actions/DeviceActions/actions';
import { scale } from 'react-native-size-matters';
import  {diconnectFromDevice} from '../model/Utils/DeviceUtils'

function BLEDevicesList(props){
  const ListRef = useRef(null);
  const {height} = Dimensions.get("screen")
  // const 
  const {
    setDevice,
  } = props.parentProps;

 

    const renderItem = ({ item, index }) => (
      // {console.log('item',item)}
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
        ellipsizeMode="tail">Device Id: {item === null || item === undefined?"N/A": item.id}</Text>
        <Text style={{flex:1,fontSize:scale(12)}}>name: {item === null || item === undefined?"Unknown":item.name}</Text>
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