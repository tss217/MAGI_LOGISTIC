from sqlalchemy.orm import Session
from models import Team, Bags,Routes
from schema import TeamCreate,BagCreate,RouteCreate
from fastapi import HTTPException
from sqlalchemy.exc import IntegrityError

#TEAM

class TeamService():
    def __init__(self,db:Session):
        self.db = db

    def create_team(self,data_team:TeamCreate)->Team:
        team = Team(teamName= data_team.teamName )

        self.db.add(team)

        try:
            self.db.commit()
            self.db.refresh(team)

            return team
        
        except IntegrityError:
            self.db.rollback()
            raise HTTPException (status_code=400,detail=f"O time '{data_team.teamName}' já está cadastrado.")
        

    def get_team(self)->list[Team]:
        return self.db.query(Team).all()

#def create_team(db:Session, data:TeamCreate)->Team:
#    team = Team(teamName = data.teamName)
#    db.add(team)
#    db.commit()
#    db.refresh(team)
#    return team

#def get_team(db:Session)->list[Team]:
#    return db.query(Team).all()


#ROUTE

class RouteService():
    def __init__(self,db:Session):
        self.db = db

    def create_route(self,data_route:RouteCreate)->Routes:
        route = Routes  (route_name = data_route.route_name, parking_spot = data_route.parking_spot, team_id = data_route.team_id)

        self.db.add(route)

        try:
            self.db.commit()
            self.db.refresh(route)
            _ = route.team

            return route
        
        except IntegrityError as e:
            self.db.rollback()
            erro_msg = str(e.orig).lower()

            if "parking_spot" in erro_msg:
                raise HTTPException(status_code=400,detail="Essa vaga já está ocupada por outra rota.")
            
            elif "route_name" in erro_msg:
                raise HTTPException(status_code=400,detail=f"A rota '{data_route.route_name}' já está cadastrada.") 
            
            else: 
                 raise HTTPException(status_code=400, detail="Erro de integridade ao criar a rota.")
            
    def get_route(self)->list[Routes]:
        return self.db.query(Routes).all()        

#BAG

class BagService():
    def __init__(self,db:Session):
        self.db = db

    def create_bag(self, data_list:list[BagCreate])->Bags:
        bags_created = []
        saw_bag = set()

        for data_bag in data_list:
           

            if  data_bag.numberBag in saw_bag:
                raise HTTPException(status_code=400,detail=f"A bag de número {data_bag.numberBag} já existe.")

            saw_bag.add(data_bag.numberBag)

            bag = Bags(numberBag=data_bag.numberBag, route_id = data_bag.route_id)


            self.db.add(bag)
            bags_created.append(bag)

        try:
            self.db.commit()
        except IntegrityError:
            self.db.rollback()
            raise HTTPException(status_code=400,detail="Uma ou mais bags enviadas já possuem esse número cadastrado no banco.")

        for bag in bags_created:
            self.db.refresh(bag)
           # _ = bag.team
            
        return bags_created

    def get_bags(self)->list[Bags]:
        return self.db.query(Bags).all() 

    def get_qtd_bags(self)->int:
        return len(self.get_bags())

    def get_bag_by_team(self,team_id)->list[Bags]:
        return self.db.query(Bags).join(Routes).filter(Routes.team_id == team_id).order_by(Bags.numberBag.asc()).all()

    def get_qtd_bag_by_team(self,team_id):
        return len(self.get_bag_by_team(team_id))

    def get_bag_by_number(self,numberBag)->Bags | None:
        return self.db.query(Bags).filter(Bags.numberBag == numberBag).first()

    def beep(self,numberBag)->Bags | None:
        bag = self.db.query(Bags).filter(Bags.numberBag == numberBag).first()

        if bag:
            bag.bag_status = True
            self.db.commit()
            self.db.refresh(bag)

        return bag

    def beeped_bag(self)->list[Bags]:
        done_bags =  self.db.query(Bags).filter(Bags.bag_status == True).all()
        qtd_done_bags = len(done_bags)

        return{"count":qtd_done_bags, "missing":self.get_qtd_bags() - qtd_done_bags, "done_porcent":qtd_done_bags/self.get_qtd_bags()*100, "bags":done_bags}

    def beeped_bag_by_team(self, team_id)->list[Bags]:
        done_bag_by_teaam =  self.db.query(Bags).join(Routes).filter(Bags.bag_status == True, Routes.team_id == team_id).order_by(Bags.numberBag.asc()).all()
        qtd_done_bag_by_team = len(done_bag_by_teaam)

        return {"count":qtd_done_bag_by_team, "missing":self.get_qtd_bag_by_team(team_id) - qtd_done_bag_by_team, "done_porcent": qtd_done_bag_by_team/self.get_qtd_bag_by_team(team_id)*100,"bags":done_bag_by_teaam}



#def create_bag(db:Session,data:BagCreate)-> Bags:
#    bags = Bags(numberBag= data.numberBag, team_id = data.team_id)
#    db.add(bags)
#    db.commit()

#    _ = bags.team

#    db.refresh(bags)

#    return bags

#def get_bag(db:Session)->list[Bags]:
#    return db.query(Bags).all()

