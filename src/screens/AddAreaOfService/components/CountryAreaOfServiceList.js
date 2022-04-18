import React, { useState,useRef,useEffect } from 'react'
import { View, Text,FlatList,Dimensions ,StyleSheet} from 'react-native'
import { ListItem, Avatar } from 'react-native-elements'
import { Chip } from 'react-native-paper';
import { scale } from 'react-native-size-matters';
import {update_auth_state} from "../../../redux/actions/AuthActions/authActions"
import {connect} from 'react-redux';
import { list_area_of_service, remove_area_of_service } from '../../../apis/centreProvider/CentreProvider';
import { AreaOfService } from '../../../model/Utils/AreaOfService';
import LoadingShimmer from '../../../components/LoadingShimmer';
import { Icon } from 'react-native-elements'
import { ProviderAreaOfService } from '../containers/addAreaOfService';
import { store_user_information } from '../../../redux/actions/UserDataStorageActions/actions';
import {useToast} from 'native-base'
import { MainUserManagement } from '../../../model/UserManagement/MainUserManagement';
import { TouchableOpacity } from 'react-native-gesture-handler';
import DeleteIcon from  '../../../assets/icons/BinIcon'
import NoLocationIcon from  '../../../assets/icons/NoLocation'

const {height} = Dimensions.get("screen")

 function CountryAreaOfServiceList(props) {
  const userManager = new MainUserManagement(props.userProfile)
  const toast = useToast()
   const countriesByKeys = ProviderAreaOfService.getAreaOfServicesByKeys();
    const flatlistRef = useRef();
    const [countryName,setCountryName] = useState(countriesByKeys.length > 0 ?countriesByKeys[0]:'')
    const [servicesList,setServicesList]= useState([])
    const [loading,setLoading] = useState(true)
    const [countries,setCountries] = useState(defineCountries())

    

      useEffect(()=>{
        getProviderServicesList(props.token,countryName)
      },[countryName,loading])


      useEffect(()=>{
        const name = ProviderAreaOfService.getAreaOfServicesByKeys().length > 0 ?countriesByKeys[0]:'';
       
          setCountries(defineCountries())
          setCountryName(`${name}`)
          setLoading(true)
          ProviderAreaOfService.storeProviderAreaOfServices()
        
        
      },[props.openModal,props.showPostalCode])

      function defineCountries(){
        return ProviderAreaOfService.getAreaOfServicesByValues().map((value,index)=>{
          return {selected: index === 0?true:false,country:value}
        })
      }
      function keyExtractor(item, index){
          return index.toString()
      }

      function chooseAnAreaOfService(index,data = []){
        const previouslyChosenIndex = data.findIndex((current)=>{
            return current.selected === true
        })
        const newChosenCountry = data[index]

       if(JSON.stringify(data[previouslyChosenIndex]) !== JSON.stringify(newChosenCountry)){
          //change it to false
        data[previouslyChosenIndex].selected = false;
        newChosenCountry.selected = true;

        //Swap the chosen element with the first element
        const firstElement = data[0];
        data[0] = newChosenCountry;
        data[index] = firstElement;

        //Update the UI
        const final = [];
        data.forEach((element)=>{
            final.push(element)
        })
        setCountries(final)
        flatlistRef.current.scrollToOffset({offset:0,animated:true})
        setCountryName(ProviderAreaOfService.getAreaOfServiceKeyByValue(newChosenCountry.country))
       setLoading(true)
       }
      }
      
      
      function getProviderServicesList(token,countryName){
        if(countryName.length > 0 && token.length > 0){
          list_area_of_service(token,countryName).then((result)=>{
            if(result.length > 0){
             
              setServicesList(result);
            }else{
              setServicesList(result);
            }
            setLoading(false)
          }).catch(()=>{
            setLoading(false)
          })
        }else{
          setLoading(false)

        }
      }

      function renderItem({ item,index }){
          return(
            <Chip mode="outlined" 
            textStyle={{color:"black",alignSelf:'center',textAlign:'center',}}
            style={{height:scale(52),margin:scale(5),backgroundColor:item.selected?'#AEF2AC':"#DCF2E3",justifyContent:'center',alignItems:'center',minWidth:scale(80)}} onPress={() =>{
              chooseAnAreaOfService(index,countries)
            }}>{item.country}</Chip>
          )
      }

      function renderPostalCode({ item,index }){
        const countryID = servicesList[index].country_id;
        const zipcode = servicesList[index].zip_code;

        function DeletePostalCode(){
          return(
            <TouchableOpacity  onPress={()=>{
              if(userManager.getSignedUser_zip_code() !== zipcode){
                remove_area_of_service(props.token,countryID,zipcode).then((result)=>{
                  if(result === true){
                    servicesList.splice(index,1);
                    const newList = servicesList.map((value)=>{
                      return value;
                    })
                    if(servicesList.length === 0){
                      ProviderAreaOfService.removeAnAreaOfService(countryID)
                      setCountries(defineCountries())
                      setCountryName(ProviderAreaOfService.getAreaOfServicesByKeys().length > 0 ?countriesByKeys[0]:'')

                    }

                    if(ProviderAreaOfService.getAreaOfServicesByKeys().length === 0){
                      props.setOpenModal(true)
                    }

                    setServicesList(newList)
                  }
                })
              }
           
            }}
            style={{flex:1,margin:scale(5),color:'white',justifyContent:"center",textAlignVertical:"center",textAlign:"center",}}
            >
              <DeleteIcon height={scale(18)} width={scale(18)} fill='rgba(251,41,58,255)'/>
            </TouchableOpacity>
          )
        }
        return(
              <View style={[{color:'white',margin:scale(20),marginBottom:scale(5),borderRadius:scale(10),elevation:scale(20),flexDirection:'row',justifyContent:'center',alignItems:'center'},styles.postal_code_item]}>
                  <Text style={{flex:5,color:'white',fontWeight:'900',justifyContent:"center",textAlignVertical:"center",padding:scale(20),textAlign:"center",}}>{`${item.country_name},${item.zip_code}`}</Text>
                 {userManager.getSignedUser_zip_code() !== zipcode? <DeletePostalCode/>:<></>}
              </View>
            
        )
    }

    function NoPostalCodeList(){

      function NoLocationStatus(){
        return(
            <NoLocationIcon height={scale(42)} width={scale(42)} fill='#AEF2AC'/>
        )
      }
        return(
          <View style={{height:height * 0.6,alignItems:"center",justifyContent:'center',flexDirection:'column',elevation:scale(20), shadowColor: 'white',
          shadowOffset: { width: 2, height: 2 },
          shadowOpacity: 0.8,
          shadowRadius: 10}}>

          <View style={{height:"65%",alignItems:"center",justifyContent:'center',flexDirection:'column',}}>
              <NoLocationStatus/>
              <Text style={{textAlign:'center',color:'white',fontSize:scale(16),marginTop:scale(10),elevation:scale(20), shadowColor: 'white',
              shadowOffset: { width: 2, height: 2 },
              shadowOpacity: 0.8,
              shadowRadius: 10}}>Sorry, no postal code in {AreaOfService[countryName]}!</Text>
          </View>

          <View  style={{height:"35%"}}></View>
          </View>
        )
    }
    function PostalCodeHeader(){
      return(
        <Text style={[{width:'100%',paddingTop:scale(20),fontSize:scale(16),fontWeight:'900',paddingLeft:scale(30)},styles.text_headers]}>Postal Codes </Text>
      )
    }
    return (
        <View style={props.style}>
             <View style={{height:scale(120)}}>
                <Text style={[{color:'#9CCCFF',textAlign:'justify',paddingLeft:scale(30),paddingBottom:scale(10),marginTop:scale(20),fontWeight:'900'},styles.text_headers]}>Area Of Service</Text>
                <FlatList
                    keyExtractor={keyExtractor}
                    data={countries}
                    showsHorizontalScrollIndicator={false}
                    horizontal={true}
                    renderItem={renderItem}
                    ref={flatlistRef}
                    style={{paddingLeft:scale(20)}}
                />
             </View>
             {
               loading === true? <LoadingShimmer/>:<FlatList
               keyExtractor={keyExtractor}
               ListHeaderComponent={<PostalCodeHeader/>}
               stickyHeaderIndices={[0]}
               data={servicesList}
               ListEmptyComponent={<NoPostalCodeList/>}
               showsVerticalScrollIndicator={false}
               renderItem={renderPostalCode}
               style={{flex:3,}}
              />
             }
        </View>
    )
}

const styles = StyleSheet.create({
text_headers:{
  color:"rgba( 255, 255, 255,0.7)",
  fontSize:scale(18)
},
postal_code_item:{
  backgroundColor:'rgba(23, 29, 47,255)',
  shadowColor:"rgba(23, 29, 47,255)",
          shadowOffset: { width: 1, height: 1},
          shadowOpacity: 0.5,
          shadowRadius: 10},
remove_postal_code_item:{
  backgroundColor:'rgba(251,41,58,255)'
}

})

const mapStateToProps = state=>({
    token: state.authRespObject.token,
    userProfile:state.userDataStorageObject.userProfile,
})

export default connect(mapStateToProps,{
    update_auth_state,
    store_user_information
})(CountryAreaOfServiceList)