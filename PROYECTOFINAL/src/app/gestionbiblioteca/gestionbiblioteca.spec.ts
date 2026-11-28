import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Gestionbiblioteca } from './gestionbiblioteca';

describe('Gestionbiblioteca', () => {
  let component: Gestionbiblioteca;
  let fixture: ComponentFixture<Gestionbiblioteca>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Gestionbiblioteca]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Gestionbiblioteca);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
