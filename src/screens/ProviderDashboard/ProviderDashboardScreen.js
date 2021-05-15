import React,{useState,useEffect} from 'react'
import { View, Text,ScrollView,Image,TouchableOpacity,FlatList,BackHandler,Animated } from 'react-native'
import {Button,Avatar,ListItem,Icon} from 'react-native-elements'
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import CompanySignatureComponent from '../../components/CompanySignatureComponent'
import {connect} from 'react-redux';
import {store_user_information} from '../../redux/actions/UserDataStorageActions/actions'
import {logout} from '../../apis/authentication/authentication'
import {update_auth_state} from '../../redux/actions/AuthActions/authActions'
import {get_remote_user_data} from '../../redux/actions/RemoteUserData/actions'
import CentreAI from '../../components/CentreAI'
import UsersControlMenu from '../../components/UsersControlMenu';
import { update_internet_state } from '../../redux/actions/AppState/actions';
import NoInternetModal from '../../components/NoInternetModal';
import { get_patient_img_from_assId, list_patients_for_provider } from '../../apis/centreProvider/CentreProvider'
import {AreaOfService} from "../../model/Utils/areaOfService"
import LinearGradient from 'react-native-linear-gradient';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder'
import { scale } from 'react-native-size-matters'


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
    <View style={{margin:10}}>
      <View style={{ flexDirection: "row" }}>
        <ShimmerPlaceholder
          width={40} height={40}
          style={{ marginRight: 5,borderRadius:20 }}
          ref={avatarRef}
          isReversed={isReversed}
          shimmerColors={shimmerColors}
          shimmerStyle={[hasBorder && { borderRadius: 40 }]}
          stopAutoRun
          visible={avatarVisible}
        />
         
        <View style={{ justifyContent: "space-between" }}>
          <ShimmerPlaceholder
            width={300}
            style={{marginBottom:5}}
            ref={firstLineRef}
            isReversed={isReversed}
            shimmerColors={shimmerColors}
            shimmerStyle={[hasBorder]}
            stopAutoRun
            visible={visible}
          /> 
          <ShimmerPlaceholder
            width={300}
            ref={secondLineRef}
            isReversed={isReversed}
            shimmerColors={shimmerColors}
            shimmerStyle={[hasBorder]}
            stopAutoRun
            visible={visible}
            style={{marginBottom:5}}
          />
          <ShimmerPlaceholder
            width={300}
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
function NoAssociatedPatientComponent(){
  return(
    <View style={{flex:1,alignItems:"center",justifyContent:"center",alignSelf:"center",marginTop:"30%"}}>
        <Text style={{color:"grey",fontSize:24,textAlign:"center",alignSelf:"center",marginBottom:10}}>No associated patients</Text>
        <Text style={{color:"grey",fontSize:14,textAlign:"center",alignSelf:"center",marginBottom:10}}>Check your patients request</Text>
        <Icon
        name='person-add-alt-1'
        type='MaterialIcons'
        color='#517fa4'
        size={56}
      />
    </View>
  )
}
function ProviderDashboardScreen(props) {
    
    const [userManager,setUserManager] = useState(new MainUserManagement(props.userProfile))
    const [visible, setVisible] = useState(false);
    const [noInternetConnection,setNoInternetConnection] = useState(!props.hasInternet)
    const [Patients,setPatients] = useState([])
    const [loadingData,setLoadingData] = useState(true)
    const toggleOverlay = () => {
      setVisible(!visible);
    };
   

    useEffect(()=>{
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
        })
         
       
      }).catch((err)=>{
        console.log("No patients available")
      })

      setTimeout(()=>{
        if(Patients.length === 0){
          setLoadingData(false)
        }
      },3000)
    },[props.navigation])
    function renderElement({item,i}){
       return(
                <ListItem  key={i} bottomDivider containerStyle={{margin:5,backgroundColor:"#DBE2E9"}}
                onPress={()=>{
                  
                    props.navigation.navigate("BiometricsScreen")
                    
                    get_remote_user_data(item)

                }}> 
                    <Avatar source={item.profile_picture === undefined || item.profile_picture.length === 0 ?require("../../assets/icons/dummy_profile_pic.png"):{uri:"data:image/png;base64," + item.profile_picture}} rounded={true} size='medium' />
                    <ListItem.Content>
                    <ListItem.Title>{item.profile.first_name + " " + item.profile.last_name}</ListItem.Title>
                    <ListItem.Subtitle>{AreaOfService[item.profile.country]}</ListItem.Subtitle>
                    </ListItem.Content>
                </ListItem>
       )
    }

  
    return (
        <View style={{flex:1,backgroundColor:"#000000"}}> 
         <CentreAI />
                <UsersControlMenu  visible={visible} setVisible={setVisible} navigation={props.navigation} remoteUser={props.remoteUser}/>
        <View style={{flex:6}}>   
                <Text style={{alignSelf:"center",color:"#CCFFE5",fontSize:18}}>Dr. {userManager.getSignedUser_firstName() + " " + userManager.getSignedUser_last_name()}</Text>
               <View style={{margin:10,flex:2}}>
               <FlatList
                        data={Patients}
                        renderItem={renderElement}
                        showsVerticalScrollIndicator={false}
                        showsHorizontalScrollIndicator={false}
                        ListEmptyComponent={loadingData === true? <ShowShimmers/>:<NoAssociatedPatientComponent/>}
                        
                    />
               </View>
        </View>
            
      
            <Button 
                TouchableComponent={TouchableOpacity}
                buttonStyle={{backgroundColor:"#8DC9AA",width:311,marginBottom:scale(20), height:52,borderRadius:100,elevation:200,alignItems:"center",justifyContent:'center',
                shadowColor:"#000",shadowOffset:{width:0,height:2},
                shadowOpacity:0.1,shadowRadius:2 ,elevation:2,alignSelf:"center"}}
                title="Logout"
                titleStyle={{color:"black"}}
                onPress={()=>{
                        logout({session_token:props.token})
                }}/>
                
                <NoInternetModal visible={props.hasInternet}/> 
     
    </View>
    )
}

const mapStateToProps = state=>({
    userProfile:state.userDataStorageObject.userProfile,
    token: state.authRespObject.token,
    hasInternet: state.appStateObject.hasInternet,
    profilePicture:state.userDataStorageObject.profilePicture,
})
export default connect(mapStateToProps,{
  store_user_information,
  update_internet_state,
  update_auth_state})(ProviderDashboardScreen)