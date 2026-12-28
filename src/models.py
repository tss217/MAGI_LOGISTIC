from sqlalchemy import Integer, String, ForeignKey, Boolean
from sqlalchemy.orm import Mapped, mapped_column, relationship
from database import Base


class Team(Base):
    __tablename__ = "team"
    id: Mapped[int] = mapped_column(Integer,primary_key=True,index=True)
    teamName: Mapped[str] = mapped_column(String,unique=True,nullable=False)

class Routes(Base):
    __tablename__ = "route"
    id: Mapped[int] = mapped_column(Integer,primary_key=True,index=True)
    route_name: Mapped[str] = mapped_column(String,unique=True,nullable=False)
    parking_spot: Mapped[int | None] = mapped_column(Integer,unique=True, nullable=True, default=None)
    team_id: Mapped[int|None] = mapped_column(ForeignKey("team.id")) 

    team: Mapped["Team"] = relationship(lazy="joined")


class Bags(Base):
    __tablename__ = "bags"
    id: Mapped[int] = mapped_column(Integer,primary_key=True,index=True)
    numberBag: Mapped[int] = mapped_column(Integer,unique=True,nullable=False)
    bag_status:Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    #team_id: Mapped[int] = mapped_column(ForeignKey("team.id"))
    route_id:Mapped[int] = mapped_column(ForeignKey("route.id"))

    #team: Mapped["Team"] = relationship(lazy="joined")
    route: Mapped["Routes"] = relationship(lazy="joined") 
