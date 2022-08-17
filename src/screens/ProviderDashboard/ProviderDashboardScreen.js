import React,{useState,useEffect} from 'react'
import { View, Text,ScrollView,Image,TouchableOpacity,FlatList,Platform,Animated } from 'react-native'
import {Button,Avatar,ListItem,Icon,Overlay} from 'react-native-elements'
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import CompanySignatureComponent from '../../components/CompanySignatureComponent'
import {connect} from 'react-redux';
import { store_user_information} from '../../redux/actions/UserDataStorageActions/actions'
import {logout} from '../../apis/authentication/authentication'
import {update_auth_state} from '../../redux/actions/AuthActions/authActions'
import {get_remote_user_data, provider_change_liveview} from '../../redux/actions/RemoteUserData/actions'
import CentreAI from '../../components/CentreAI'
import UsersControlMenu from '../../components/UsersControlMenu';
import { update_internet_state } from '../../redux/actions/AppState/actions';
import NoInternetModal from '../../components/NoInternetModal';
import { get_patient_img_from_assId, list_patients_for_provider } from '../../apis/centreProvider/CentreProvider'
import {AreaOfService} from "../../model/Utils/AreaOfService"
import LinearGradient from 'react-native-linear-gradient';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder'
import { scale } from 'react-native-size-matters'
import { SafeAreaView } from 'react-native'
import PushNotificationIOS from '@react-native-community/push-notification-ios';
import { StackActions } from '@react-navigation/native';
import {acceptPatientRequestEvent,ACCEPT_REQUEST_EVENT} from '../../model/Utils/ProviderEvents'
import { store } from '../../redux'
import { updateMyPatientProfile } from '../../redux/ProviderRedux/Patient/actions/actions'
import AddPersonIcon from '../../assets/icons/AddFriend'
import HelpMessage from '../../components/HelpMessage'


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
    const facebookAnimated = Animated.stagger(400, [avatarRef.current.getAnimated(), Animated.parallel([
      firstLineRef.current.getAnimated(),
      secondLineRef.current.getAnimated(),
      thirdLineRef.current.getAnimated()
    ])])
    Animated.loop(facebookAnimated).start();
  }, [])

  return (
    <View style={{margin:scale(10)}}>
      <View style={{ flexDirection: "row" }}>
        <ShimmerPlaceholder
          width={scale(40)} height={scale(40)}
          style={{ marginRight:scale(5),borderRadius:scale(20) }}
          ref={avatarRef}
          isReversed={isReversed}
          shimmerColors={shimmerColors}
          shimmerStyle={[hasBorder && { borderRadius: scale(40) }]}
          stopAutoRun
          visible={avatarVisible}
        />
         
        <View style={{ justifyContent: "space-between" }}>
          <ShimmerPlaceholder
            width={scale(300)}
            style={{marginBottom:scale(5)}}
            ref={firstLineRef}
            isReversed={isReversed}
            shimmerColors={shimmerColors}
            shimmerStyle={[hasBorder]}
            stopAutoRun
            visible={visible}
          /> 
          <ShimmerPlaceholder
            width={scale(300)}
            ref={secondLineRef}
            isReversed={isReversed}
            shimmerColors={shimmerColors}
            shimmerStyle={[hasBorder]}
            stopAutoRun
            visible={visible}
            style={{marginBottom:scale(5)}}
          />
          <ShimmerPlaceholder
            width={scale(300)}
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
    {[0,1,2,3,4,5].map((value,index)=>{
      return(
        <FacebookContent/>
      )
    })}
   </>
 )
}
function NoAssociatedPatientComponent({navigation}){
  function AddServiceRequestIcon(){
    return(
      <TouchableOpacity   onPress={()=>navigation.navigate("ProviderServiceRequestScreen")}>
                  <AddPersonIcon height={scale(36)} width={scale(36)} fill='#517fa4'/>

      </TouchableOpacity>
    )
  }
  return(
    <View style={{flex:1,alignItems:"center",justifyContent:"center",alignSelf:"center",marginTop:"30%"}}>
        <Text style={{color:"grey",fontSize:scale(18),textAlign:"center",alignSelf:"center",marginBottom:scale(10)}}>No associated patients</Text>
        <Text style={{color:"grey",fontSize:scale(12),textAlign:"center",alignSelf:"center",marginBottom:scale(10)}}>Check your patients request</Text>
        <AddServiceRequestIcon/>
    </View>
  )
}
function ProviderDashboardScreen(props) {
    
    const userManager= new MainUserManagement(props.userProfile)
    const [visible, setVisible] = useState(false);
    const [noInternetConnection,setNoInternetConnection] = useState(!props.hasInternet)
    const [Patients,setPatients] = useState([])
    const [loadingData,setLoadingData] = useState(true)
    const [helpMessageVisible,setHelpMessageVisible] = useState(false)
    const [acceptationEvent,setAcceptationEvent] = useState(acceptPatientRequestEvent)

    const toggleOverlay = () => {
      setVisible(!visible);
    };

    useEffect(()=>{

      getProviderPatient()

      if(Platform.OS === "ios"){
        PushNotificationIOS.requestPermissions().then().catch()
        
      }
      const providerAcceptsRequest = ()=>{
        getProviderPatient()
      }
      acceptationEvent.on(ACCEPT_REQUEST_EVENT,providerAcceptsRequest)

      return ()=>{acceptationEvent.removeListener(ACCEPT_REQUEST_EVENT,providerAcceptsRequest)}
    },[props.navigation])

    function getProviderPatient(){
      list_patients_for_provider(props.token).then((patients)=>{
        const imgPromises = [];

        for(let i = 0; i < patients.length; i++){
          imgPromises.push(new Promise((resolve)=>{
            return get_patient_img_from_assId(props.token,patients[i].ass_id).then((img)=>{
                resolve(img)  
            })
          }))
         }
      
       return Promise.all(imgPromises).then((patientsImg)=>{

          for(let i = 0; i < patients.length; i++){
            patients[i]["profile_picture"] = patientsImg[i];
          } 
          setPatients(patients)
          setLoadingData(false)
        })
         
       
      }).catch((err)=>{
        console.log("No patients available")
      })

      
    }

    // const toggleOverlayHelpMessage = () => {
    //   setHelpMessageVisible(false);
    // };
    function hasProviderChangedLiveView(previousPatient,new_assID){
      try{
          //notify socket if a different patient was selected
          const {ass_id} = previousPatient
       provider_change_liveview(ass_id !== new_assID)
      }catch(err){
        provider_change_liveview(true)
      }


    }

    function renderElement({item,i}){
       return(
                <ListItem  key={i} bottomDivider containerStyle={{margin:scale(5),backgroundColor:"#DBE2E9"}}
                onPress={()=>{
                  //selected patient association id
                  const {ass_id} = item;
                    
                    const providerProfile = props.userProfile;
                   
                    // props.navigation.navigate("BiometricsScreen",{"providerProfile":providerProfile,"ass_id":ass_id})
                    props.navigation.navigate("MyPatientProfileScreen")

                  store.getState().remoteUserObject.currentRemoteUser

                  hasProviderChangedLiveView(store.getState().remoteUserObject.currentRemoteUser,ass_id)
                    get_remote_user_data(item)
                    updateMyPatientProfile({
                      patientProfile:item.profile,
                      ass_id:ass_id,
                      profile_picture:item.profile_picture 
                    })

                }}> 
                    <Avatar source={item.profile_picture === undefined || item.profile_picture.length === 0 ?require("../../assets/icons/dummy_profile_pic.png"):{uri:"data:image/png;base64," + item.profile_picture}} rounded={true} size='medium' />
                    <ListItem.Content>
                    <ListItem.Title>{item.profile.first_name + " " + item.profile.last_name}</ListItem.Title>
                    <ListItem.Subtitle>{AreaOfService[item.profile.country]}</ListItem.Subtitle>
                    </ListItem.Content>
                </ListItem>
       )
    }

  //   function HelpMessage(){
  //     return (
  //         <Overlay isVisible={helpMessageVisible} onBackdropPress={toggleOverlayHelpMessage} overlayStyle={{backgroundColor:"#D9D9D9"}} fullScreen={false}>
  //             <View style={{margin:scale(10)}}> 
  //                 <Text style={{alignSelf:"center",fontSize:scale(26),marginBottom:scale(20)}}>Help</Text>
  //                 <Text style={{alignSelf:"center",fontSize:scale(18),marginBottom:scale(20)}}>NumberOne AI, Inc. takes customer support very seriously. If you have a question, please email us at shared@numberone.ai.</Text>
  //                 <Button 
  //                     TouchableComponent={TouchableOpacity}
  //                     buttonStyle={{backgroundColor:"grey",width:scale(120), height:scale(52),borderRadius:scale(100),elevation:scale(200),alignItems:"center",justifyContent:'center',
  //                     shadowColor:"#000",shadowOffset:{width:scale(0),height:scale(2)},
  //                         shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),alignSelf:"center"}}
  //                         onPress={()=>{setHelpMessageVisible(false)}}
  //                             title="OK"
  //                             titleStyle={{color:"black"}}
  //                             />
  //             </View>
  //         </Overlay>
  //     )
  // }

  
    return (
        <View style={{flex:1,backgroundColor:"#000000"}}> 
          <SafeAreaView style={{flex:1}}>
          <CentreAI />
                <UsersControlMenu  visible={visible} setVisible={setVisible} navigation={props.navigation} remoteUser={props.remoteUser} setHelpMessageVisible={setHelpMessageVisible}/>
                <HelpMessage isVisible={helpMessageVisible} setIsVisible={setHelpMessageVisible}/>
        <View style={{flex:6}}>   
                <Text style={{alignSelf:"center",color:"#CCFFE5",fontSize:scale(18)}}>Dr. {userManager.getSignedUser_firstName() + " " + userManager.getSignedUser_last_name()}</Text>
               <View style={{margin:scale(10),flex:2}}>
               <FlatList
                        data={Patients}
                        renderItem={renderElement}
                        showsVerticalScrollIndicator={false}
                        showsHorizontalScrollIndicator={false}
                      ListEmptyComponent={loadingData === true? <ShowShimmers/>:<NoAssociatedPatientComponent navigation={props.navigation}/>}
                        
                    />
               </View>
        </View>
            
      
            <Button 
                TouchableComponent={TouchableOpacity}
                buttonStyle={{backgroundColor:"#8DC9AA",width:scale(300),marginBottom:scale(20), height:scale(52),borderRadius:scale(100),elevation:scale(200),alignItems:"center",justifyContent:'center',
                shadowColor:"#000",shadowOffset:{width:scale(0),height:scale(2)},
                shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),alignSelf:"center"}}
                title="Logout"
                titleStyle={{color:"black",fontSize:scale(16)}}
                onPress={()=>{
                        logout({session_token:props.token})
                }}/>
                
                
                <NoInternetModal visible={props.hasInternet}/> 
          </SafeAreaView>
      </View>
    )
}

const mapStateToProps = state=>({
    userProfile:state.userDataStorageObject.userProfile,
    token: state.authRespObject.token,
    auth_state: state.authRespObject.auth_state,
    hasInternet: state.appStateObject.hasInternet,
    profilePicture:state.userDataStorageObject.profilePicture,
    acceptRequestEvent:state.userDataStorageObject.acceptRequestEvent
})

export default connect(mapStateToProps,{
  store_user_information,
  update_internet_state,
  update_auth_state})(ProviderDashboardScreen)