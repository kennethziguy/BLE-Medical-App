import React,{useState,useEffect} from 'react'
import { View, Text,FlatList,Animated } from 'react-native'
import CentreAI from '../../components/CentreAI'
import {Avatar,ListItem} from 'react-native-elements'
import { get_patient_biometrics, list_user_biometrics_parts } from '../../apis/centreProvider/CentreProvider'
import { RemoteUserManagement } from '../../model/UserManagement/RemoteUserManagement'
import {connect} from 'react-redux'
import {get_remote_user_data} from '../../redux/actions/RemoteUserData/actions'
import {update_auth_state} from '../../redux/actions/AuthActions/authActions'
import moment from 'moment'
import { update_patient_biometric_parts } from '../../redux/actions/BiometricsActions/actions'
import LinearGradient from 'react-native-linear-gradient';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder'


const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient)
const FacebookContent = ({ isReversed, shimmerColors, hasData, hasBorder, randomWidth }) => {
  // Handle visible
  const [visible, setVisible] = React.useState(false)
  const [avatarVisible, setAvatarVisible] = React.useState(false)
  React.useEffect(() => {
    setTimeout(() => {
      hasData && setVisible(true)
    }, 2000)
  }, [])

  // Handle animation
  const avatarRef = React.createRef()
  const firstLineRef = React.createRef()
  const secondLineRef = React.createRef()
  const thirdLineRef = React.createRef()

  React.useEffect(() => {
    const facebookAnimated = Animated.stagger(400, [ Animated.parallel([
      firstLineRef.current.getAnimated(),
      secondLineRef.current.getAnimated(),
      thirdLineRef.current.getAnimated()
    ])])
    Animated.loop(facebookAnimated).start();
  }, [])

  return (
    <View style={{margin:10}}>
      <View style={{ flexDirection: "row" }}>
        {/* <ShimmerPlaceholder
          width={40} height={40}
          style={{ marginRight: 5,borderRadius:20 }}
          ref={avatarRef}
          isReversed={isReversed}
          shimmerColors={shimmerColors}
          shimmerStyle={[hasBorder && { borderRadius: 40 }]}
          stopAutoRun
          visible={avatarVisible}
        />
          */}
        <View style={{ justifyContent: "space-between" }}>
          <ShimmerPlaceholder
            width={500}
            style={{marginBottom:5}}
            ref={firstLineRef}
            isReversed={isReversed}
            shimmerColors={shimmerColors}
            shimmerStyle={[hasBorder]}
            stopAutoRun
            visible={visible}
          /> 
          <ShimmerPlaceholder
            width={500}
            ref={secondLineRef}
            isReversed={isReversed}
            shimmerColors={shimmerColors}
            shimmerStyle={[hasBorder]}
            stopAutoRun
            visible={visible}
            style={{marginBottom:5}}
          />
          <ShimmerPlaceholder
            width={500}
            ref={thirdLineRef}
            isReversed={isReversed}
            shimmerColors={shimmerColors}
            shimmerStyle={[hasBorder]}
            stopAutoRun
            visible={visible}
          />
        </View>
      </View>
    </View>
  )
}

function ShowShimmers(){
 const component = [];

 for(let i = 0; i < 10; i++){
   component.push(i)
 }

 return(
   <>
    {component.map((value,index)=>{
      return(
        <FacebookContent/>
      )
    })}
   </>
 )
}




 function BiometricsScreen(props) {
    const [remoteUserManager,setRemoteUserManager] = useState(new RemoteUserManagement(props.remoteUser))
    const [biometrics,setBiometrics] = useState([])
    const [loadingData,setLoadingData] = useState(true)

    useEffect(()=>{
        get_patient_biometrics(props.token,remoteUserManager.getAssociationId()).then((bios)=>{
            setBiometrics(Object.values(bios))
            // console.log('Object.values(bios)',Object.values(bios))
        })
        setTimeout(()=>{
            if(biometrics.length === 0){
              setLoadingData(false)
            }
          },60000)
    },[props.navigation])
    function renderElement({item,i}){
        return(
                 <ListItem  key={i} bottomDivider containerStyle={{margin:5,backgroundColor:"#DBE2E9",borderRadius:10}}
                 onPress={()=>{
                   
                     
                    list_user_biometrics_parts(props.token,item.sequence_id,item.ass_id).then((bio_parts)=>{
                        update_patient_biometric_parts(Object.values(bio_parts))
                        props.navigation.navigate("DashboardScreens")
                    })
 
                 }}> 
                     <ListItem.Content >
                     <ListItem.Title style={{fontSize:20}}>{moment(item.start_time).format('dddd Do YYYY')}</ListItem.Title>
                     <ListItem.Subtitle style={{fontSize:16}}>{moment(item.start_time).format('MMMM Do YYYY, h:mm:ss a')}</ListItem.Subtitle>
                     </ListItem.Content>
                 </ListItem>
        )
     }


     function NoBiometricsComponent(){
        return(
          <View style={{flex:1,alignItems:"center",justifyContent:"center",alignSelf:"center",margin:10,marginTop:"55%"}}>
              <Text style={{color:"grey",fontSize:24,textAlign:"center",alignSelf:"center",marginBottom:10}}>Patient {remoteUserManager.getRemoteUser_firstName} {remoteUserManager.getRemoteUser_lastName()} has no medical data recorded</Text>
              <Text style={{color:"grey",fontSize:14,textAlign:"center",alignSelf:"center",marginBottom:10}}>Request medical data</Text>
             
          </View>
        )
      }
    return (
        <View style={{flex:1,backgroundColor:"#000000"}}>
            <CentreAI />
            <Text style={{color:"white",fontSize:24,textAlign:"center",alignSelf:"center"}}>{remoteUserManager.getRemoteUser_firstName} {remoteUserManager.getRemoteUser_lastName()} Biometrics</Text>
            <FlatList
                        data={biometrics}
                        renderItem={renderElement}
                        showsVerticalScrollIndicator={false}
                        showsHorizontalScrollIndicator={false}
                        style={{margin:10,height:"80%"}}
                        ListEmptyComponent={loadingData === true?<ShowShimmers/>:<NoBiometricsComponent/>}
                    />
        </View>
    )
}

const mapStateToProps = state=>({
    remoteUser: state.remoteUserObject.currentRemoteUser,
    token: state.authRespObject.token
})
export default connect(mapStateToProps,{
    get_remote_user_data,
    update_auth_state
  })(BiometricsScreen)